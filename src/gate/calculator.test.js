import { calculate } from "./calculator";

test.each([
  ["2+3*4",14], ["(2+3)*4",20], ["2^3^2",512], ["-2^2",-4],
  ["2^-3",0.125], ["sqrt(81)+log(100)+ln(e)",12], ["5!/(3!*2!)",10],
  ["sin(30)",0.5], ["cos(60)",0.5], ["asin(0.5)",30], ["1e-3*1000",1],
])("calculator evaluates %s safely",(expression,value)=>expect(calculate(expression)).toBeCloseTo(value,9));
test("radian mode uses radians",()=>expect(calculate("sin(pi/2)",false)).toBe(1));
test.each(["", "1/0", "sqrt(-1)", "(-2)!", "2+", "2(3)", "sin(30", "globalThis.alert(1)","constructor(1)"])("calculator rejects invalid or unsafe input %s",expression=>expect(()=>calculate(expression)).toThrow());
