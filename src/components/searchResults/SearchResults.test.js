import React from "react";
import {
  render,
  screen,
  fireEvent,
  act,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router";
import axios from "axios";
import SearchResults from "./SearchResults";
import { WidthContext } from "../../utils/WidthContext";

jest.mock("axios");

jest.mock("../../Auth/groupAuth", () => ({
  isAdmin: jest.fn(() => true),
  isUser: jest.fn(() => true),
}));

describe("SearchResults Component", () => {
  const mockSetActiveWidth = jest.fn();

  const renderComponent = (searchText = "") => {
    return render(
      <WidthContext.Provider value={{ setActiveWidth: mockSetActiveWidth }}>
        <MemoryRouter initialEntries={[`/search?searchText=${searchText}`]}>
          <SearchResults />
        </MemoryRouter>
      </WidthContext.Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders 'Please enter a valid Line Name.' when no searchText is provided", async () => {
    axios.get.mockResolvedValueOnce({ data: [] });

    await act(async () => {
      renderComponent();
    });

    expect(
      screen.getByText("Please enter a valid Line Name.")
    ).toBeInTheDocument();
  });

  test("renders voltage table when API returns valid data", async () => {
    const mockData = [
      {
        voltageRating: 220,
        detailCircuitMapDTOs: [
          {
            mapNo: "123",
            circuitNo: "456",
            lineName: "Test Line",
            circuitGridNames: "Grid A",
            mapFiles: "file1.pdf",
            mapGridNames: "Grid B",
            type: "Type A",
            revDate: "2023-01-01T00:00:00",
            system: "System A",
          },
        ],
      },
    ];
    axios.get.mockResolvedValueOnce({ data: mockData });

    await act(async () => {
      renderComponent("test");
    });

    await waitFor(() =>
      expect(screen.getByText("220 kv Lines")).toBeInTheDocument()
    );
  });

  test("calls setActiveWidth on component mount", async () => {
    await act(async () => {
      renderComponent();
    });
    expect(mockSetActiveWidth).toHaveBeenCalledWith("SearchResults");
  });

  // test("renders 'No records were found' message when API returns empty data", async () => {
  //   axios.get.mockResolvedValueOnce({ data: [] });

  //   await act(async () => {
  //     renderComponent("test");
  //   });

  //   // const noRecordsMessage = await screen.findByTestId("noRecord");
  //   // expect(noRecordsMessage).toBeInTheDocument();

  //   expect(
  //     screen.getByText("No records were found that match your criteria.")
  //   ).toBeInTheDocument();
  // });

  test("navigates to home when 'Return to Main' button is clicked", async () => {
    delete window.location;
    window.location = { href: "" };

    await act(async () => {
      renderComponent();
    });

    const button = screen.getByText("Return to Main");
    fireEvent.click(button);

    // Assert that window.location.href is updated correctly
    expect(window.location.href).toBe("/SLCM/home");
  });
});
