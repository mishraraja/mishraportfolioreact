import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import GateArcade from "./GateArcade";
import { makeMock } from "./questions";
import { newAttempt } from "./progress";
import { getProgress, setProgress, setProgressOwner } from "../learning/progressStore";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const open=path=>render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/gate/*" element={<GateArcade/>}/></Routes></MemoryRouter>);
const startMock=()=>{fireEvent.click(screen.getByRole("checkbox",{name:/I have read the instructions/}));fireEvent.click(screen.getByRole("button",{name:/Start Mock 01/}));};
beforeEach(()=>{localStorage.clear();setProgressOwner(null);global.fetch=jest.fn(async url=>({ok:true,json:async()=>JSON.parse(readFileSync(resolve("public",url.slice(1)),"utf8"))}));});
afterEach(()=>{jest.useRealTimers();setProgressOwner(null);});

test("a student reads a lesson, reveals reasoning and persists understanding",async()=>{
  const {unmount}=open("/gate/learn/logic");
  await screen.findByRole("heading",{name:"Normal forms and logical consequence"});
  expect(screen.getByRole("heading",{level:1})).toHaveTextContent("Propositions");
  fireEvent.click(screen.getByRole("button",{name:"Check your reasoning"}));
  expect(screen.getByRole("status")).toHaveTextContent("contrapositive");
  fireEvent.click(screen.getByRole("checkbox"));
  expect(getProgress("gate").lessons.logic).toBe(true);
  unmount();open("/gate/learn/logic");expect(screen.getByRole("checkbox")).toBeChecked();
  await screen.findByRole("heading",{name:"Normal forms and logical consequence"});
});

test("practice hides solutions until a committed answer, then records revision",()=>{
  open("/gate/practice");
  const check=screen.getByRole("button",{name:"Check answer"});expect(check).toBeDisabled();
  expect(screen.queryByText(/Accepted answer:/)).not.toBeInTheDocument();
  fireEvent.click(screen.getAllByRole("radio")[0]);fireEvent.click(check);
  expect(screen.getByText(/Accepted answer:/)).toBeInTheDocument();
  expect(getProgress("reviews")["gate:mock-1-q1"].attempts).toBe(1);
  fireEvent.click(screen.getByRole("button",{name:/Next question/}));
  expect(screen.queryByText(/Accepted answer:/)).not.toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Check answer"})).toBeDisabled();
});

test("a mock saves answers and flags, resumes and requires a concrete submission",()=>{
  const {unmount}=open("/gate/test/mock-1");
  expect(screen.getByRole("button",{name:/Start Mock 01/})).toBeDisabled();
  startMock();
  fireEvent.click(screen.getAllByRole("radio")[0]);
  expect(getProgress("gate").exams["mock-1"].responses).toEqual({});
  fireEvent.click(screen.getByRole("button",{name:"Mark for Review & Next"}));
  expect(getProgress("gate").exams["mock-1"].cursor).toBe(1);
  unmount();open("/gate/test/mock-1");
  expect(screen.getByText("Question 2 / 65")).toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Question 1, answered & marked for review"})).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"Review & submit"}));
  expect(getProgress("gate").exams["mock-1"].submittedAt).toBe(0);
  fireEvent.click(screen.getByRole("button",{name:"Submit test now"}));
  expect(screen.getByRole("heading",{level:1})).toHaveTextContent("Test results and solutions");
  expect(getProgress("gate").exams["mock-1"].submittedAt).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole("button",{name:"Retake this paper"}));
  expect(screen.getByRole("button",{name:"Replace attempt and start timer"})).toBeVisible();
});

test("expiry automatically submits the saved snapshot, including on an expired reload",()=>{
  jest.useFakeTimers();jest.setSystemTime(20000);
  const paper=makeMock("mock-1"),attempt=newAttempt(paper,1000);attempt.deadline=21000;
  setProgress("gate",{lessons:{},exams:{[paper.id]:attempt}});
  const {unmount}=open("/gate/test/mock-1");
  expect(screen.getByRole("timer")).toHaveTextContent("0:00:01");
  act(()=>jest.advanceTimersByTime(1000));
  expect(screen.getByRole("heading",{level:1})).toHaveTextContent("Test results and solutions");
  unmount();setProgress("gate",{lessons:{},exams:{[paper.id]:attempt}});
  open("/gate/test/mock-1");
  expect(screen.getByRole("heading",{level:1})).toHaveTextContent("Test results and solutions");
});

test("expiry evaluates a saved answer and excludes a later unsaved draft",()=>{
  jest.useFakeTimers();jest.setSystemTime(20000);
  const paper=makeMock("mock-1"),attempt=newAttempt(paper,1000);attempt.deadline=21000;
  attempt.responses[paper.questions[0].id]=["A"];attempt.cursor=1;
  setProgress("gate",{lessons:{},exams:{[paper.id]:attempt}});
  open("/gate/test/mock-1");
  fireEvent.click(screen.getAllByRole("radio")[0]);
  act(()=>jest.advanceTimersByTime(1000));
  const saved=getProgress("gate").exams[paper.id];
  expect(saved.responses[paper.questions[0].id]).toEqual(["A"]);
  expect(saved.responses[paper.questions[1].id]).toBeUndefined();
  expect(screen.getByRole("heading",{level:1})).toHaveTextContent("Test results and solutions");
  expect(document.body.style.overflow).not.toBe("hidden");
});

test("official study questions have complete worked solutions and preserved alternative keys",async()=>{
  open("/gate/papers/2023-cs");
  fireEvent.change(screen.getByLabelText("Question number"),{target:{value:"30"}});
  fireEvent.click(screen.getByText("Show the official answer for Q30"));
  const selected=screen.getByText("Show the official answer for Q30").closest("details");
  expect(await within(selected).findByText(/Accepted answer: 2 or 4/)).toBeVisible();
  expect(await within(selected).findByText(/trace/)).toBeVisible();
  const solution=screen.getByRole("heading",{name:/Lucas/}).closest("article");
  fireEvent.click(within(solution).getByText("Worked solution for Q15"));
  expect(await within(solution).findByText(/Accepted answer: A/)).toBeVisible();
  expect(within(solution).getByRole("link",{name:/Read the original question/})).toHaveAttribute("href",expect.stringContaining("https://gate2026.iitg.ac.in/"));
});

test("the textbook loads extended teaching and hides exercise answers until requested",async()=>{
  open("/gate/learn/normalization");
  expect(await screen.findByRole("heading",{name:"Normal forms and decomposition guarantees"})).toBeVisible();
  const exercise=screen.getByText("1. Can a relation be in3NF but notBCNF?").closest("details");
  expect(exercise.open).toBe(false);
  fireEvent.click(within(exercise).getByText(/Can a relation/));
  expect(within(exercise).getByText(/prime attribute/)).toBeVisible();
  expect(screen.getByRole("navigation",{name:"In this lesson"})).toBeInTheDocument();
});

test("a failed chapter download is recoverable without losing foundation notes",async()=>{
  global.fetch.mockImplementationOnce(async()=>({ok:false}));
  open("/gate/learn/boolean");
  expect(await screen.findByRole("alert")).toHaveTextContent("could not be loaded");
  expect(screen.getByRole("heading",{name:"Build the idea"})).toBeVisible();
  fireEvent.click(screen.getByRole("button",{name:"Retry textbook chapter"}));
  expect(await screen.findByRole("heading",{name:"Minimization by maps and tables"})).toBeVisible();
});
