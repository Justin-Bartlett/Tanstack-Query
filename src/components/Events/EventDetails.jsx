import { useState } from "react"
import { useParams, Link, Outlet, useNavigate } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"

import { deleteEvent, fetchEvent, queryClient } from "../../util/http.js"

import Header from "../Header.jsx"
import Modal from "../UI/Modal.jsx"
import ErrorBlock from "../UI/ErrorBlock.jsx"
import useFormattedDate from "../../util/formatted.js"

export default function EventDetails() {
  const [isDeleting, setIsDeleting] = useState(false)

  const navigate = useNavigate()
  const params = useParams()
  const id = params.id

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["events", id],
    queryFn: ({ signal }) => fetchEvent({ signal, id }),
    enabled: id !== undefined,
  })

  const {
    mutate,
    isPending: isPendingDeletion,
    isError: isErrorDeleting,
    error: deleteError,
  } = useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["events"],
        refetchType: "none",
      })
      navigate("/events")
    },
  })

  function handleStartDelete() {
    setIsDeleting(true)
  }

  function handleStopDelete() {
    setIsDeleting(false)
  }

  function handleDeleteEvent() {
    mutate({ id })
  }

  !isPending && console.log("data = ", data)

  let formattedDate
  let content

  if (isPending) {
    content = (
      <div id="event-details-content" className="center">
        <p>"Fetching event details..."</p>
      </div>
    )
  }

  if (isError) {
    content = (
      <ErrorBlock
        title="An error occurred"
        message={error.info?.message || "Failed to fetch event details."}
      />
    )
  }

  if (data) {
    formattedDate = useFormattedDate(data)
    content = (
      <>
        <header>
          <h1>{data?.title}</h1>
          <nav>
            <button onClick={handleStartDelete}>Delete</button>
            <Link to="edit">Edit</Link>
          </nav>
        </header>
        <div id="event-details-content">
          <img src={`http://localhost:3000/${data.image}`} alt={data.title} />
          <div id="event-details-info">
            <div>
              <p id="event-details-location">{data.location}</p>
              <time dateTime={`Todo-DateT$Todo-Time`}>
                {formattedDate} at {data.time}
              </time>
            </div>
            <p id="event-details-description">{data.description}</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      {isDeleting && (
        <Modal onClose={handleStopDelete}>
          <h2>Are you sure?</h2>
          <p>
            Do you really want to delete this event? This action cannot be
            undone.
          </p>
          <div className="form-actions">
            {isPendingDeletion ? (
              <p>Deleting, please wait</p>
            ) : (
              <>
                <button onClick={handleStopDelete} className="button-text">
                  Cancel
                </button>
                <button onClick={handleDeleteEvent} className="button">
                  Delete
                </button>
              </>
            )}
          </div>
          {isErrorDeleting && (
            <ErrorBlock
              title="Failed to delete event"
              message={
                deleteError.info?.message ||
                "Failed to delete event. Please try again later."
              }
            />
          )}
        </Modal>
      )}

      <Outlet />
      <Header>
        <Link to="/events" className="nav-item">
          View all Events
        </Link>
      </Header>
      <article id="event-details">{content}</article>
    </>
  )
}
