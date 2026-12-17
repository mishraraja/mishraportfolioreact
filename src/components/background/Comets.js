export function Comets({ animated }) {
  return <div className="cosmos-comets" data-animated={animated}>
    {[0,1,2,3].map(index => <i key={index} className={`cosmos-comet cosmos-comet--${index}`} />)}
  </div>;
}
