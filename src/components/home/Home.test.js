import React from "react";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  act,
} from "@testing-library/react";
import axios from "axios";
import "@testing-library/jest-dom";
import Home from "./home.component";
import { MemoryRouter } from "react-router";
import { WidthContext } from "../../utils/WidthContext";

jest.mock("axios");
const mockedUsedNavigate = jest.fn();

jest.mock("react-router", () => ({
  ...jest.requireActual("react-router"),
  useNavigate: () => mockedUsedNavigate,
}));

jest.mock("../../Auth/groupAuth", () => ({
  isAdmin: jest.fn(() => true),
  isUser: jest.fn(() => true),
}));

const mockSetActiveWidth = jest.fn();

process.env.REACT_APP_BASE_URL = "https://mock-api-url.com";

const renderWithRouter = (ui, { route = "/" } = {}) => {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <WidthContext.Provider value={{ setActiveWidth: mockSetActiveWidth }}>
        {ui}
      </WidthContext.Provider>
    </MemoryRouter>
  );
};

beforeAll(() => {
  window.scrollTo = jest.fn();
});

describe("Home Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("fetches and displays data", async () => {
    axios.get.mockResolvedValue({
      data: [
        {
          divisionName: "Division 1",
          gridDetails: [
            {
              gridName: "Grid 1",
              gridId: "1",
              switchingCenters: [
                { switchingCenterName: "SC 1", switchingCenterId: "1" },
              ],
            },
          ],
        },
        {
          divisionName: "Division 2",
          gridDetails: [
            {
              gridName: "Grid 2",
              gridId: "2",
              switchingCenters: [
                { switchingCenterName: "SC 2", switchingCenterId: "2" },
              ],
            },
          ],
        },
      ],
    });

    await act(async () => {
      renderWithRouter(<Home />);
    });

    await waitFor(() =>
      expect(screen.getByText("Division 1")).toBeInTheDocument()
    );
    expect(screen.getByText("Grid 1")).toBeInTheDocument();
    expect(screen.getByText("SC 1")).toBeInTheDocument();
    expect(screen.getByText("Division 2")).toBeInTheDocument();
    expect(screen.getByText("Grid 2")).toBeInTheDocument();
    expect(screen.getByText("SC 2")).toBeInTheDocument();
  });

  test("handles search functionality", async () => {
    axios.get.mockResolvedValue({
      data: [
        {
          divisionName: "Division 1",
          gridDetails: [
            {
              gridName: "Grid 1",
              gridId: "1",
              switchingCenters: [
                { switchingCenterName: "SC 1", switchingCenterId: "1" },
              ],
            },
          ],
        },
        {
          divisionName: "Division 2",
          gridDetails: [
            {
              gridName: "Grid 2",
              gridId: "2",
              switchingCenters: [
                { switchingCenterName: "SC 2", switchingCenterId: "2" },
              ],
            },
          ],
        },
      ],
    });

    renderWithRouter(<Home />);

    await waitFor(() => expect(screen.getByText("Search")).toBeInTheDocument());

    const searchInput = screen.getByLabelText("search");
    fireEvent.change(searchInput, { target: { value: "test" } });
    fireEvent.click(screen.getByRole("button", { name: /Search/i }));

    await waitFor(() => {
      expect(screen.getByLabelText("search")).toHaveValue("test");
    });

    expect(mockedUsedNavigate).toHaveBeenCalledWith({
      pathname: "/SLCM/searchResults",
      search: "searchText=TEST",
    });
  });

  test("handles continue button functionality", async () => {
    axios.get.mockResolvedValue({
      data: [
        {
          divisionName: "Division 1",
          gridDetails: [
            {
              gridName: "Grid 1",
              gridId: "1",
              switchingCenters: [
                { switchingCenterName: "SC 1", switchingCenterId: "1" },
              ],
            },
          ],
        },
        {
          divisionName: "Division 2",
          gridDetails: [
            {
              gridName: "Grid 2",
              gridId: "2",
              switchingCenters: [
                { switchingCenterName: "SC 2", switchingCenterId: "2" },
              ],
            },
          ],
        },
      ],
    });

    await act(async () => {
      renderWithRouter(<Home />);
    });

    await waitFor(() =>
      expect(screen.getByText("Division 1")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByLabelText("SC 1"));
    fireEvent.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(sessionStorage.getItem("originalGridName")).toBe("Grid 1");
    });
  });

  test("displays error message when no switching center is selected", async () => {
    renderWithRouter(<Home />);

    fireEvent.click(screen.getByText("Continue"));

    await waitFor(() => {
      expect(
        screen.getByText("Please select a Switching Center")
      ).toBeInTheDocument();
    });
  });
});
