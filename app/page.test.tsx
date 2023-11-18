import { render, screen } from "@testing-library/react"
import React from "react"
import { expect, test } from "vitest"
import Home from "./page"

test("Home page renders correctly", async () => {
    render(<Home />);
    expect(screen.getByText("Population data from RESAS API")).toBeDefined();
    expect(screen.getByText("Loading")).toBeDefined();
    expect(screen.getByTestId("tabsBox")).toBeDefined();
    expect(screen.getByText("総人口")).toBeDefined();
    expect(screen.getByText("年少人口")).toBeDefined();
    expect(screen.getByText("生産年齢人口")).toBeDefined();
    expect(screen.getByText("老年人口")).toBeDefined();
    expect(screen.getByTestId("line")).toBeDefined();
})