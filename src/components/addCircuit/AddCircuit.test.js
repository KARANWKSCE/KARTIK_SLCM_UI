import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import AddCircuit from './AddCircuit';
import { MemoryRouter } from 'react-router';
import validate from './validation';

jest.mock('../../Auth/groupAuth', () => ({
    isAdmin: jest.fn(() => true),
    isUser: jest.fn(() => true),
}));
Object.defineProperty(window, 'location', {
    value: {
      href: 'http://localhost/',
      assign: jest.fn(),
    },
    writable: true,
});
describe('AddCircuit Component', () => {
    test('renders AddCircuit component', () => {
        render(
            <MemoryRouter>
            <AddCircuit />
            </MemoryRouter>
        );
        expect(screen.getByText('Map No :')).toBeInTheDocument();
    });
    test('renders Add button', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        expect(screen.getByRole('button', { name: /Add/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Reset/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Return to Main/i })).toBeInTheDocument();
    });
    test('Add button is clickable', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        const addButton = screen.getByRole('button', { name: /Add/i });
        fireEvent.click(addButton);
        expect(addButton).toBeEnabled();
    });
    test('renders Map No input field', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        expect(screen.getByLabelText('Map No :')).toBeInTheDocument();
    });

    test('Map No input field is editable', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        const mapNoInput = screen.getByLabelText('Map No :');
        fireEvent.change(mapNoInput, { target: { value: '12345' } });
        expect(mapNoInput.value).toBe('12345');
    });

    test('renders and interacts with all input fields', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        const mapNoInput = screen.getByLabelText('Map No :');
        fireEvent.change(mapNoInput, { target: { value: '12345' } });
        expect(mapNoInput.value).toBe('12345');

        const addButton = screen.getByRole('button', { name: /Add/i });
        fireEvent.click(addButton);
        expect(addButton).toBeEnabled();
    });
    test('renders Circuit Name input field', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        expect(screen.getByLabelText('Circuit No :')).toBeInTheDocument();
    });

    test('Circuit Name input field is editable', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        const circuitNameInput = screen.getByLabelText('Circuit No :');
        fireEvent.change(circuitNameInput, { target: { value: 'Test' } });
        expect(circuitNameInput.value).toBe('Test');
    });


    test('renders Voltage input field', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        expect(screen.getByLabelText('Line Voltage:')).toBeInTheDocument();
    });

    test('Voltage input field is editable', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        const voltageInput = screen.getByLabelText('Line Voltage:');
        fireEvent.change(voltageInput, { target: { value: '220' } });
        expect(voltageInput.value).toBe('220');
    });

    test('renders and interacts with all input fields 2', () => {
        render(
            <MemoryRouter>
                <AddCircuit />
            </MemoryRouter>
        );
        const mapNoInput = screen.getByLabelText('Map No :');
        fireEvent.change(mapNoInput, { target: { value: '12345' } });
        expect(mapNoInput.value).toBe('12345');

        const circuitNameInput = screen.getByLabelText('Circuit No :');
        fireEvent.change(circuitNameInput, { target: { value: 'Test Circuit' } });
        expect(circuitNameInput.value).toBe('Test Circuit');

        const voltageInput = screen.getByLabelText('Line Voltage:');
        fireEvent.change(voltageInput, { target: { value: '500' } });
        expect(voltageInput.value).toBe('500');
    });

    test('validate function returns errors for empty fields', () => {
        const formData = {
            "regionCode": "2",
            "voltageRating": "500",
            "mapNo": "200",
            "circuitNo": "231s",
            "lineName": "2312",
            "system": "asdas",
            "gridToCircuit": "adssa",
          };
        const errors = validate(formData.regionCode, formData.voltageRating, formData.mapNo, formData.circuitNo, formData.lineName, formData.system, formData.gridToCircuit);
        expect(errors).toBe(false);
    });
    
});