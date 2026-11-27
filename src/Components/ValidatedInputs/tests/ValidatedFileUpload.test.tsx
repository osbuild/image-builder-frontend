import React, { useState } from 'react';

import { fireEvent, screen } from '@testing-library/react';
import { Provider } from 'react-redux';

import type { ValidationResult } from '@/store/slices/wizard';
import { renderWithRedux } from '@/test/testUtils';

import { ValidatedFileUpload } from '../ValidatedFileUpload';

const dropRejectedFile = (input: HTMLElement) => {
  const file = new File(['payload'], 'invalid.bin', {
    type: 'application/octet-stream',
  });
  fireEvent.drop(input, {
    dataTransfer: {
      files: [file],
      items: [
        {
          kind: 'file',
          type: file.type,
          getAsFile: () => file,
        },
      ],
      types: ['Files'],
    },
  });
};

const validateNumber = (value: string): ValidationResult<number> => {
  const number = Number(value);
  if (!value.trim() || !Number.isFinite(number)) {
    return {
      errors: [{ message: 'Enter a valid number', kind: 'format' }],
    };
  }

  return { data: number, errors: [] };
};

describe('ValidatedFileUpload', () => {
  it('validates edited text and commits the parsed value on blur', () => {
    const onCommit = vi.fn();

    renderWithRedux(
      <ValidatedFileUpload<number>
        id='number-upload'
        value=''
        validator={validateNumber}
        onCommit={onCommit}
        helperText='Upload a text file'
        rejectedFileMessage='Unsupported file'
        filenamePlaceholder='Drag and drop a file or upload'
      />,
    );

    const input = screen.getByRole('textbox', { name: /file upload/i });
    fireEvent.change(input, { target: { value: 'not a number' } });
    fireEvent.blur(input);

    expect(screen.getByText('Enter a valid number')).toBeInTheDocument();
    expect(onCommit).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '42' } });
    fireEvent.blur(input);

    expect(onCommit).toHaveBeenCalledWith(42);
  });

  it('keeps rejection feedback when a rejected upload clears the committed value', async () => {
    const ControlledUpload = () => {
      const [value, setValue] = useState('17');
      return (
        <ValidatedFileUpload
          id='number-upload'
          value={value}
          validator={validateNumber}
          onCommit={vi.fn()}
          onClear={() => setValue('')}
          rejectedFileMessage='Unsupported file'
          dropzoneProps={{
            accept: { 'text/plain': ['.txt'] },
          }}
        />
      );
    };
    renderWithRedux(<ControlledUpload />);

    const input = screen.getByRole('textbox', { name: /file upload/i });
    dropRejectedFile(input);

    expect(await screen.findByText('Unsupported file')).toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  it('clears rejected file content and resets the error when value changes', async () => {
    const onClear = vi.fn();
    const renderUpload = (value: string) => (
      <ValidatedFileUpload
        id='number-upload'
        value={value}
        validator={validateNumber}
        onCommit={vi.fn()}
        onClear={onClear}
        rejectedFileMessage='Unsupported file'
        dropzoneProps={{
          accept: { 'text/plain': ['.txt'] },
        }}
      />
    );
    const { rerender, store } = renderWithRedux(renderUpload('17'));

    const input = screen.getByRole('textbox', { name: /file upload/i });
    dropRejectedFile(input);

    expect(await screen.findByText('Unsupported file')).toBeInTheDocument();
    expect(onClear).toHaveBeenCalledTimes(1);

    rerender(<Provider store={store}>{renderUpload('42')}</Provider>);

    expect(screen.queryByText('Unsupported file')).not.toBeInTheDocument();
    expect(input).toHaveValue('42');
  });
});
