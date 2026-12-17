// A small expression grammar; never execute calculator input as JavaScript.
export function calculate(expression, degrees=true) {
  if(typeof expression!=="string"||expression.length>240)throw new Error("Use an expression of at most 240 characters.");
  const tokens=expression.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[()+\-*/^!%]/gi)||[];
  if(tokens.join("").toLowerCase()!==expression.replace(/\s/g,"").toLowerCase())throw new Error("Use numbers, operators and the available functions.");
  let position=0,depth=0;
  const take=token=>tokens[position]===token?(position++,true):false;
  function sum(){let n=product();while(tokens[position]==="+"||tokens[position]==="-"){const op=tokens[position++],r=product();n=op==="+"?n+r:n-r;}return n;}
  function product(){let n=unary();while(["*","/","%"].includes(tokens[position])){const op=tokens[position++],r=unary();n=op==="*"?n*r:op==="/"?n/r:n%r;}return n;}
  function unary(){if(take("+"))return unary();if(take("-"))return -unary();return power();}
  function power(){const n=postfix();return take("^")?n**unary():n;}
  function postfix(){let n=atom();while(take("!")){if(!Number.isInteger(n)||n<0||n>170)throw new Error("Factorial requires an integer from 0 to 170.");let f=1;for(let i=2;i<=n;i++)f*=i;n=f;}return n;}
  function atom(){
    if(++depth>64)throw new Error("Expression is too deeply nested.");
    let n;
    if(take("(")){n=sum();if(!take(")"))throw new Error("Close every parenthesis.");}
    else {
      const token=tokens[position++];
      if(token===undefined)throw new Error("Complete the expression.");
      const lower=token.toLowerCase();
      if(lower==="pi")n=Math.PI;
      else if(lower==="e")n=Math.E;
      else if(/^(?:\d|\.)/.test(token))n=Number(token);
      else {
        const toRad=degrees?Math.PI/180:1,toAngle=degrees?180/Math.PI:1;
        const functions={sqrt:Math.sqrt,ln:Math.log,log:Math.log10,exp:Math.exp,abs:Math.abs,sin:x=>Math.sin(x*toRad),cos:x=>Math.cos(x*toRad),tan:x=>Math.tan(x*toRad),asin:x=>Math.asin(x)*toAngle,acos:x=>Math.acos(x)*toAngle,atan:x=>Math.atan(x)*toAngle};
        if(!Object.hasOwn(functions,lower)||!take("("))throw new Error("Use a supported function followed by parentheses.");
        const argument=sum();if(!take(")"))throw new Error("Close every parenthesis.");n=functions[lower](argument);
      }
    }
    depth--;return n;
  }
  const value=sum();
  if(position!==tokens.length)throw new Error("Separate values with an operator.");
  if(!Number.isFinite(value))throw new Error("This expression has no finite real result.");
  return Number(value.toPrecision(12));
}
