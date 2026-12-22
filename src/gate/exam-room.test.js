import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import GateArcade from "./GateArcade";
import { EMPTY_GATE, newAttempt } from "./progress";
import { makeMock } from "./questions";
import { getProgress, setProgress, setProgressOwner } from "../learning/progressStore";
import { validateProgress } from "../learning/validation";

const paper=makeMock("mock-1"),state=()=>getProgress("gate").exams[paper.id];
const open=()=>render(<MemoryRouter initialEntries={["/gate/test/mock-1"]}><Routes><Route path="/gate/*" element={<GateArcade/>}/></Routes></MemoryRouter>);
beforeEach(()=>{localStorage.clear();setProgressOwner(null);setProgress("gate",{...EMPTY_GATE,exams:{[paper.id]:newAttempt(paper)}});});
afterEach(()=>setProgressOwner(null));

test("palette navigation discards only the unsaved draft and retains five states across reload",()=>{
  const {unmount}=open();
  expect(screen.getByRole("button",{name:"Question 1, not answered"})).toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Question 3, not visited"})).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole("radio")[0]);
  fireEvent.click(screen.getByRole("button",{name:"Question 2, not visited"}));
  expect(state().responses).toEqual({});
  fireEvent.click(screen.getByRole("button",{name:"Mark for Review & Next"}));
  expect(screen.getByRole("button",{name:"Question 2, marked for review"})).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"Question 1, not answered"}));
  fireEvent.click(screen.getAllByRole("radio")[0]);
  fireEvent.click(screen.getByRole("button",{name:"Save & Next"}));
  expect(state().responses[paper.questions[0].id]).toEqual(["A"]);
  fireEvent.click(screen.getByRole("button",{name:"Question 1, answered"}));
  fireEvent.click(screen.getAllByRole("radio")[1]);
  fireEvent.click(screen.getByRole("button",{name:"Question 3, not answered"}));
  expect(state().responses[paper.questions[0].id]).toEqual(["A"]);
  unmount();open();
  expect(screen.getByRole("button",{name:"Question 1, answered"})).toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Question 2, marked for review"})).toBeInTheDocument();
  expect(screen.getByRole("button",{name:"Question 3, not answered"})).toBeInTheDocument();
});

test("NAT keypad, calculator and submission save warning work together",()=>{
  open();
  fireEvent.click(screen.getByRole("button",{name:/Computer Science & IT/}));
  expect(screen.getByRole("textbox",{name:/Numerical answer/})).toHaveAttribute("readonly");
  fireEvent.click(screen.getByRole("button",{name:"Enter 2"}));
  fireEvent.click(screen.getByRole("button",{name:"Change answer sign"}));
  fireEvent.click(screen.getByRole("button",{name:"Decimal point"}));
  fireEvent.click(screen.getByRole("button",{name:"Enter 5"}));
  expect(screen.getByRole("textbox",{name:/Numerical answer/})).toHaveValue("-2.5");
  fireEvent.click(screen.getByRole("button",{name:"Calculator"}));
  const calculator=screen.getByRole("dialog",{name:"Scientific calculator"});
  fireEvent.change(within(calculator).getByRole("textbox",{name:"Expression"}),{target:{value:"2^3+sqrt(81)"}});
  fireEvent.click(within(calculator).getByRole("button",{name:"Calculate"}));
  expect(within(calculator).getByLabelText("Calculator result")).toHaveTextContent("17");
  fireEvent.change(within(calculator).getByRole("textbox",{name:"Expression"}),{target:{value:"2+3"}});
  fireEvent.click(within(calculator).getByRole("button",{name:"x²"}));
  fireEvent.click(within(calculator).getByRole("button",{name:"Calculate"}));
  expect(within(calculator).getByLabelText("Calculator result")).toHaveTextContent("25");
  fireEvent.click(within(calculator).getByRole("button",{name:"1/x"}));
  fireEvent.click(within(calculator).getByRole("button",{name:"Calculate"}));
  expect(within(calculator).getByLabelText("Calculator result")).toHaveTextContent("0.04");
  fireEvent.click(within(calculator).getByRole("button",{name:"Close exam tool"}));
  fireEvent.click(screen.getByRole("button",{name:"Review & submit"}));
  expect(screen.getByRole("alert")).toHaveTextContent("Question 11 has unsaved changes");
  expect(state().responses[paper.questions[10].id]).toBeUndefined();
  fireEvent.click(screen.getByRole("button",{name:"Save current response"}));
  expect(state().responses[paper.questions[10].id]).toBe("-2.5");
  fireEvent.click(screen.getByRole("button",{name:"Submit test now"}));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("heading",{level:1})).toHaveTextContent("Test results and solutions");
});

test("the final question can be saved and old attempts without visited metadata still load",()=>{
  const old=newAttempt(paper);delete old.visited;old.cursor=64;
  setProgress("gate",{...EMPTY_GATE,exams:{[paper.id]:old}});
  expect(validateProgress("gate",getProgress("gate"))).toBeTruthy();
  open();
  fireEvent.click(screen.getByRole("button",{name:"Enter 4"}));
  fireEvent.click(screen.getByRole("button",{name:"Save & Next"}));
  expect(state().responses[paper.questions[64].id]).toBe("4");
  expect(screen.getByRole("button",{name:"Question 65, answered"})).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"Clear Response"}));
  expect(state().responses[paper.questions[64].id]).toBe("");
});

test("changing the signed-in account discards another account's unsaved draft",()=>{
  setProgressOwner("alice");setProgress("gate",{...EMPTY_GATE,exams:{[paper.id]:newAttempt(paper)}});
  open();fireEvent.click(screen.getAllByRole("radio")[0]);
  expect(screen.getAllByRole("radio")[0]).toBeChecked();
  act(()=>{setProgressOwner("bob");setProgress("gate",{...EMPTY_GATE,exams:{[paper.id]:newAttempt(paper)}});});
  expect(screen.getAllByRole("radio")[0]).not.toBeChecked();
  expect(state().responses).toEqual({});
});
