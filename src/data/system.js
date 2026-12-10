/**
 * The stack as a solar system.
 *
 * The star is the JVM — everything here orbits it. Distance from the star
 * reflects how close a technology sits to the core of his day-to-day work,
 * and period follows distance the way it does in a real system: the further
 * out a body is, the slower it goes round.
 */

export const star = {
  name: "JVM",
  label: "Java Virtual Machine",
  detail: "The runtime behind Java services: classes, memory and threads working together.",
};

export const bodies = [
  {
    id: "java",
    name: "Java",
    role: "The language",
    detail: "Java services built around domain models, collections, streams and concurrency.",
    orbit: 0.34,
    radius: 15,
    period: 15,
    color: "#f89820",
    ring: false,
  },
  {
    id: "spring",
    name: "Spring Boot",
    role: "The framework",
    detail: "REST APIs, dependency injection, validation and secure request handling.",
    orbit: 0.48,
    radius: 18,
    period: 24,
    color: "#6db33f",
    ring: false,
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    role: "The datastore",
    detail: "Data modelling, transactions, indexing and query performance.",
    orbit: 0.62,
    radius: 16,
    period: 35,
    color: "#4a90d9",
    ring: false,
  },
  {
    id: "kafka",
    name: "Kafka",
    role: "The event bus",
    detail: "Asynchronous events connect services and keep background work out of the request path.",
    orbit: 0.76,
    radius: 13,
    period: 48,
    color: "#a78bfa",
    ring: false,
  },
  {
    id: "aws",
    name: "AWS",
    role: "The outer system",
    detail: "Cloud services for application deployment, storage and operations.",
    orbit: 0.9,
    radius: 14,
    period: 64,
    color: "#ff9900",
    ring: true,
  },
];

/** A small body on a fast inner orbit — the front end, always moving. */
export const comet = {
  id: "react",
  name: "React / Angular",
  role: "The front end",
  detail: "Interfaces that turn backend APIs into clear, usable application features.",
  color: "#48dbe0",
};
