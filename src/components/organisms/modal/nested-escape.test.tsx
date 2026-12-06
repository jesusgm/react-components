import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Popover from "../../molecules/popover";
import Modal from "./index";

afterEach(cleanup);

it("Escape closes a popover opened inside a modal without closing the modal", () => {
  const onClose = vi.fn();
  render(
    <Modal open onClose={onClose} title="Dialog">
      <Popover trigger={<button>More</button>} defaultOpen>
        <p>Popover body</p>
      </Popover>
    </Modal>
  );
  expect(screen.getByText("Popover body")).toBeTruthy();
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
  expect(screen.queryByText("Popover body")).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
  expect(onClose).toHaveBeenCalledTimes(1);
});
