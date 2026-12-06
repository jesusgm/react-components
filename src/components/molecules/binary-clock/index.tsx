import { Component } from "react";
import "./styles.css";

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

interface BinaryClockState {
  hours: number;
  minutes: number;
  seconds: number;
}

class BinaryClock extends Component<Record<string, never>, BinaryClockState> {
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(props: Record<string, never>) {
    super(props);

    const d = new Date();
    this.state = {
      hours: d.getHours(),
      minutes: d.getMinutes(),
      seconds: d.getSeconds(),
    };

    this.updateTime = this.updateTime.bind(this);
  }

  componentDidMount() {
    this.timer = setInterval(this.updateTime, 1000);
  }

  componentWillUnmount() {
    clearInterval(this.timer);
  }

  updateTime() {
    const d = new Date();
    this.setState({
      hours: d.getHours(),
      minutes: d.getMinutes(),
      seconds: d.getSeconds(),
    });
  }

  renderBinary(label: string, value: number) {
    const bits = value.toString(2).padStart(6, "0").split("");
    return (
      <div className="ds-binary-clock__unit">
        <span className="ds-binary-clock__label">
          {label}: <strong>{pad(value)}</strong>
        </span>
        <div className="ds-binary-clock__bits" aria-hidden="true">
          {bits.map((b, i) => (
            <span
              key={i}
              className={`ds-binary-clock__bit ${b === "1" ? "ds-binary-clock__bit--on" : ""}`}
            />
          ))}
        </div>
      </div>
    );
  }

  render() {
    const { hours, minutes, seconds } = this.state;
    return (
      <div className="ds-binary-clock" role="timer" aria-label={`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`}>
        {this.renderBinary("Horas", hours)}
        {this.renderBinary("Minutos", minutes)}
        {this.renderBinary("Segundos", seconds)}
      </div>
    );
  }
}

export default BinaryClock;
