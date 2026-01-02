import React from 'react';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router';
import Upload from './Upload';
import axios from "axios";


jest.mock('../../Auth/groupAuth', () => ({
    isAdmin: jest.fn(() => true),
    isUser: jest.fn(() => true),
}));

jest.mock("axios");
Object.defineProperty(window, 'location', {
    value: {
      href: 'http://localhost/',
      assign: jest.fn(),
    },
    writable: true,
});
describe("Upload Component yes", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('renders Upload component', async () => {
        axios.get.mockResolvedValueOnce({
            data: [{ gridName: "Grid1" }, { gridName: "Grid2" }],
        });
        await act(async () => {
            render(
                <MemoryRouter>
                    <Upload />
                </MemoryRouter>
            );
        });
        expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/api/Grid/GetGridNames"));
        expect(screen.getByText('Add Maps')).toBeInTheDocument();
    });

    it("fetches grid names on component mount", async () => {
        axios.get.mockResolvedValueOnce({
            data: [{ gridName: "Grid1" }, { gridName: "Grid2" }],
        });

        await act(async () => {
            render(
                <MemoryRouter>
                    <Upload />
                </MemoryRouter>
            );
        });

        expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/api/Grid/GetGridNames"));
        expect(await screen.findByText("Grid1")).toBeInTheDocument();
        expect(await screen.findByText("Grid2")).toBeInTheDocument();
    });


});