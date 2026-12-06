interface DotProps {
  active?: boolean;
  onClick: () => void;
}

const Dot = ({ active, onClick }: DotProps) => (
  <button
    type="button"
    aria-label="Ir a la imagen"
    aria-current={active ? "true" : undefined}
    onClick={() => onClick()}
    className={`ds-slider__dot ${active ? "ds-slider__dot--active" : ""}`}
  />
);

export default Dot;
