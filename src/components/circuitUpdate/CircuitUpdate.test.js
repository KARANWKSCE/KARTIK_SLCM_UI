import React from 'react';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router';
import CircuitUpdate from './CircuitUpdate';
import axios from "axios";

jest.mock('../../Auth/groupAuth', () => ({
    isAdmin: jest.fn(() => true),
    isUser: jest.fn(() => true),
}));
jest.mock("axios");

describe('CircuitUpdate Component', () => {
    test('renders CircuitUpdate component', async () => {
        axios.get.mockResolvedValueOnce({
            data: [
                {
                    "voltageRating": 0,
                    "circuitMapDTO": [
                        {
                            "regionCode": "2",
                            "voltageRating": 0,
                            "mapNo": "map1",
                            "circuitNo": "idle",
                            "groupCode": "2-idleI",
                            "lineName": "Etiwanda-San Bernardino 220Kv",
                            "system": "Mira Loma",
                            "gridToCircuit": "Metro East Grid",
                            "division": null,
                            "regionName": null
                        }
                    ]
                }
            ],
        });
        await act(async () => {
            render(
                <MemoryRouter>
                    <CircuitUpdate />
                </MemoryRouter>
            );
        });
        expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/api/Map/GetMapList?Region=1"));
        expect(screen.getByText('Switching Center Circuit Map Update')).toBeInTheDocument();
    });
    it("fetches grid names on component mount", async () => {
        axios.get.mockResolvedValueOnce({
            data: [
                {
                    "voltageRating": 0,
                    "circuitMapDTO": [
                        {
                            "regionCode": "2",
                            "voltageRating": 0,
                            "mapNo": "map1",
                            "circuitNo": "idle",
                            "groupCode": "2-idleI",
                            "lineName": "Etiwanda-San Bernardino 220Kv",
                            "system": "Mira Loma",
                            "gridToCircuit": "Metro East Grid",
                            "division": null,
                            "regionName": null
                        }
                    ]
                }
            ],
        });

        await act(async () => {
            render(
                <MemoryRouter>
                    <CircuitUpdate />
                </MemoryRouter>
            );
        });

        expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/api/Map/GetMapList?Region=1"));
        expect(await screen.findByText("map1")).toBeInTheDocument();
    });

});
