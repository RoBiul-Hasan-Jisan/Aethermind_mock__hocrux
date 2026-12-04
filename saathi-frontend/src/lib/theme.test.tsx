import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useSaathiTheme } from "./theme";

describe("useSaathiTheme", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("uses the supplied default and persists a shared theme choice", () => {
    const landing = renderHook(() => useSaathiTheme("light"));
    expect(landing.result.current.theme).toBe("light");

    act(() => landing.result.current.toggleTheme());
    expect(landing.result.current.theme).toBe("dark");
    expect(localStorage.getItem("saathi.dashboard-theme")).toBe("dark");

    const dashboard = renderHook(() => useSaathiTheme("light"));
    expect(dashboard.result.current.theme).toBe("dark");
  });
});
