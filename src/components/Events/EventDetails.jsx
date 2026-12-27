import { useParams, Link, Outlet, useNavigate } from "react-router-dom"
import { useQuery, useMutation } from "@tanstack/react-query"

import { deleteEvent, fetchEvent } from "../../util/http.js"

import Header from "../Header.jsx"
import LoadingIndicator from "../UI/LoadingIndicator.jsx"
import useFormattedDate from "../../util/formatted.js"

export default function EventDetails() {
  const navigate = useNavigate()
  const params = useParams()
  const id = params.id

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["event-details"],
    queryFn: ({ signal }) => fetchEvent({ signal, id }),
    enabled: id !== undefined,
  })

  function handleDeleteEvent() {
    deleteEvent({ id })
    navigate("/events")
  }

  !isPending && console.log("data = ", data)

  let formattedDate
  let content = "Nothing here yet"

  if (isPending) {
    content = <LoadingIndicator />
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
        <img src={`http://localhost:3000/${data.image}`} alt="" />
        <div id="event-details-info">
          <div>
            <p id="event-details-location">{data.location}</p>
            <time dateTime={`Todo-DateT$Todo-Time`}>
              {formattedDate} at {data.time}
            </time>
          </div>
          <p id="event-details-description">{data.description}</p>
        </div>
      </>
    )
  }

  return (
    <>
      <Outlet />
      <Header>
        <Link to="/events" className="nav-item">
          View all Events
        </Link>
      </Header>
      <article id="event-details">
        <header>
          <h1>{data?.title || "Nothing found"}</h1>
          <nav>
            <button onClick={handleDeleteEvent}>Delete</button>
            <Link to="edit">Edit</Link>
          </nav>
        </header>
        <div id="event-details-content">{content}</div>
      </article>
    </>
  )
}
