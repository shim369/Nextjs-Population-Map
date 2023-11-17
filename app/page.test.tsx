import { render, screen } from "@testing-library/react"
import React from "react"
import { expect, test } from "vitest"
import Home from "./page"

test("Home page renders correctly", async () => {
    render(<Home />);
    expect(screen.getByText("Population data from RESAS API")).toBeDefined();
    // expect(screen.getByTestId("PrefectureList")).toBeDefined();
})