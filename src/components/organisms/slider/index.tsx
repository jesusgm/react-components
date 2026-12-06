import { Component, Fragment, createRef } from "react";
import Slide from "./components/slide";
import LeftArrow from "./components/arrows/left-arrow";
import RightArrow from "./components/arrows/right-arrow";
import Dots from "./components/dots";

import "./styles.css";

export interface SliderProps {
  /** Image URLs, in order */
  images: string[];
  /** Activates autoslides every X number of seconds */
  autoSlideSeconds?: number;
  /** Activate next and previous arrows */
  arrows?: boolean;
  /** Activate navigations dots */
  dots?: boolean;
  /** Set custom slider height (px) */
  height?: number;
}

interface SliderState {
  currentIndex: number;
  translateValue: number;
}

class Slider extends Component<SliderProps, SliderState> {
  private timmer: ReturnType<typeof setTimeout> | null = null;
  private sliderRef = createRef<HTMLDivElement>();

  constructor(props: SliderProps) {
    super(props);

    this.state = {
      currentIndex: 0,
      translateValue: 0
    };

    this.goToNextSlide = this.goToNextSlide.bind(this);
    this.goToPrevSlide = this.goToPrevSlide.bind(this);
    this.goToIndexSlide = this.goToIndexSlide.bind(this);
    this.restartTimmer = this.restartTimmer.bind(this);
  }

  componentDidMount() {
    const { autoSlideSeconds } = this.props;

    if (autoSlideSeconds) {
      this.restartTimmer();
    }
  }

  restartTimmer() {
    const { autoSlideSeconds } = this.props;

    if (this.timmer) {
      clearTimeout(this.timmer);
    }

    this.timmer = setTimeout(
      () => this.goToNextSlide(),
      (autoSlideSeconds ?? 0) * 1000 || 2000
    );
  }

  componentWillUnmount() {
    if (this.timmer) clearTimeout(this.timmer);
  }

  slideWidth = () => {
    return this.sliderRef.current ? this.sliderRef.current.clientWidth : 0;
  };

  goToNextSlide() {
    if (this.state.currentIndex === this.props.images.length - 1) {
      return this.setState({
        currentIndex: 0,
        translateValue: 0
      });
    }

    this.restartTimmer();

    this.setState(prevState => ({
      currentIndex: prevState.currentIndex + 1,
      translateValue: prevState.translateValue + -this.slideWidth()
    }));
  }

  goToPrevSlide() {
    if (this.state.currentIndex === 0) {
      return this.setState({
        currentIndex: this.props.images.length - 1,
        translateValue: (this.props.images.length - 1) * this.slideWidth() * -1
      });
    }

    this.restartTimmer();

    // This will not run if we met the if condition above
    this.setState(prevState => ({
      currentIndex: prevState.currentIndex - 1,
      translateValue: prevState.translateValue + this.slideWidth()
    }));
  }

  goToIndexSlide(index: number) {
    this.restartTimmer();

    this.setState(() => ({
      currentIndex: index,
      translateValue: index * this.slideWidth() * -1
    }));
  }

  render() {
    const { images, height, arrows, dots } = this.props;

    return (
      <div className="ds-slider" ref={this.sliderRef}>
        <div
          className="ds-slider__track"
          style={{
            transform: `translateX(${this.state.translateValue}px)`,
          }}
        >
          {images.map((image, i) => (
            <Slide height={height || 350} key={i} image={image} />
          ))}
        </div>
        <div className="ds-slider__controls">
          {dots ? (
            <Dots
              images={images}
              activeIndex={this.state.currentIndex}
              goToSlide={this.goToIndexSlide}
            />
          ) : null}
          {arrows ? (
            <Fragment>
              <LeftArrow goToPrevSlide={this.goToPrevSlide} />
              <RightArrow goToNextSlide={this.goToNextSlide} />
            </Fragment>
          ) : null}
        </div>
      </div>
    );
  }
}

export default Slider;
