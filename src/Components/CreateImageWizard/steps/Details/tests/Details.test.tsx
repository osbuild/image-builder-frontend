import { screen, waitFor } from '@testing-library/react';

import { imageBuilderApi } from '@/store/api/backend';
import { initialState } from '@/store/slices/wizard';
import { clearWithWait, createUser, typeWithWait } from '@/test/testUtils';

import {
  clearBlueprintName,
  enterBlueprintDescription,
  enterBlueprintName,
  renderDetailsStep,
} from './helpers';
import {
  createDefaultFetchHandler,
  createFetchHandler,
  duplicateBlueprintsResponse,
  fetchMock,
} from './mocks';

fetchMock.enableMocks();

beforeEach(() => {
  fetchMock.mockResponse(createDefaultFetchHandler);
});

afterEach(() => {
  fetchMock.resetMocks();
});

describe('Details Component', () => {
  describe('Rendering', () => {
    test('displays step title and description', async () => {
      renderDetailsStep();

      expect(
        await screen.findByRole('heading', { name: /Details/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Enter a name and description for your blueprint/i),
      ).toBeInTheDocument();
    });

    test('displays blueprint name input field', async () => {
      renderDetailsStep();

      expect(
        await screen.findByRole('textbox', { name: /name/i }),
      ).toBeInTheDocument();
    });

    test('displays blueprint description input field', async () => {
      renderDetailsStep();

      expect(
        await screen.findByRole('textbox', { name: /description/i }),
      ).toBeInTheDocument();
    });
  });

  describe('Name Validation', () => {
    test('shows error for empty name', async () => {
      renderDetailsStep({
        details: {
          ...initialState.details,
          blueprint: {
            ...initialState.details.blueprint,
            name: 'Initial Name',
          },
        },
      });
      const user = createUser();

      await clearBlueprintName(user);

      expect(
        await screen.findByText(/Blueprint name is required/i),
      ).toBeInTheDocument();
    });

    test('shows error for name with only spaces', async () => {
      renderDetailsStep();
      const user = createUser();

      await enterBlueprintName(user, '   ');

      expect(
        await screen.findByText(/Invalid blueprint name/i),
      ).toBeInTheDocument();
    });

    test('shows error for name that is too short (1 character)', async () => {
      renderDetailsStep();
      const user = createUser();

      await enterBlueprintName(user, 'a');

      expect(
        await screen.findByText(/Invalid blueprint name/i),
      ).toBeInTheDocument();
    });

    test('shows error for name that is too long (101 characters)', async () => {
      renderDetailsStep();
      const user = createUser();

      const longName = 'a'.repeat(101);
      await enterBlueprintName(user, longName);

      expect(
        await screen.findByText(/Invalid blueprint name/i),
      ).toBeInTheDocument();
    });

    test('accepts valid name with minimum length (2 characters)', async () => {
      renderDetailsStep();
      const user = createUser();

      await enterBlueprintName(user, 'ab');

      expect(
        screen.queryByText(/Invalid blueprint name/i),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/Blueprint name is required/i),
      ).not.toBeInTheDocument();
    });

    test('accepts valid name with maximum length (100 characters)', async () => {
      renderDetailsStep();
      const user = createUser();

      const maxName = 'a'.repeat(100);
      await enterBlueprintName(user, maxName);

      expect(
        screen.queryByText(/Invalid blueprint name/i),
      ).not.toBeInTheDocument();
    });

    test('accepts name with special characters and emojis', async () => {
      renderDetailsStep();
      const user = createUser();

      await enterBlueprintName(user, 'Red Velvet 🤣');

      expect(
        screen.queryByText(/Invalid blueprint name/i),
      ).not.toBeInTheDocument();
    });
  });

  describe('Name Uniqueness', () => {
    test('shows error when name already exists', async () => {
      fetchMock.mockResponse(
        createFetchHandler({
          blueprintsResponse: duplicateBlueprintsResponse,
        }),
      );

      renderDetailsStep();
      const user = createUser();

      await enterBlueprintName(user, 'Existing Blueprint');

      expect(
        await screen.findByText(/Blueprint with this name already exists/i),
      ).toBeInTheDocument();
    });

    test.each([
      { title: 'allows the edited blueprint to keep its name', collisions: 0 },
      { title: 'rejects a name shared by another blueprint', collisions: 1 },
    ])('$title', async ({ collisions }) => {
      const [editedBlueprint] = duplicateBlueprintsResponse.data;
      const { id, name } = editedBlueprint;
      const data = [editedBlueprint];
      if (collisions > 0) {
        data.push({ ...editedBlueprint, id: 'another-blueprint-id' });
      }

      fetchMock.mockResponse(
        createFetchHandler({
          blueprintsResponse: {
            ...duplicateBlueprintsResponse,
            data,
            meta: { count: data.length },
          },
        }),
      );

      const { store } = renderDetailsStep({
        details: {
          ...initialState.details,
          blueprint: {
            ...initialState.details.blueprint,
            id: id,
            name,
          },
        },
      });

      await waitFor(() => {
        const lookup = imageBuilderApi.endpoints.getBlueprints.select({ name })(
          store.getState(),
        );
        expect(lookup.isSuccess).toBe(true);
        expect(
          screen.queryAllByText(/Blueprint with this name already exists/i),
        ).toHaveLength(collisions);
      });
    });
  });

  describe('Description Validation', () => {
    test('shows error for description that is too long (251 characters)', async () => {
      renderDetailsStep({
        details: {
          ...initialState.details,
          blueprint: {
            ...initialState.details.blueprint,
            name: 'Valid Name',
          },
        },
      });
      const user = createUser();

      const longDescription = 'a'.repeat(251);
      await enterBlueprintDescription(user, longDescription);

      expect(
        await screen.findByText(/Description is too long/i),
      ).toBeInTheDocument();
    });

    test('accepts description with maximum length (250 characters)', async () => {
      renderDetailsStep({
        details: {
          ...initialState.details,
          blueprint: {
            ...initialState.details.blueprint,
            name: 'Valid Name',
          },
        },
      });
      const user = createUser();

      const maxDescription = 'a'.repeat(250);
      await enterBlueprintDescription(user, maxDescription);

      expect(
        screen.queryByText(/Description is too long/i),
      ).not.toBeInTheDocument();
    });

    test('description is optional', async () => {
      renderDetailsStep({
        details: {
          ...initialState.details,
          blueprint: {
            ...initialState.details.blueprint,
            name: 'Valid Name',
          },
        },
      });

      expect(
        screen.queryByText(/Description is too long/i),
      ).not.toBeInTheDocument();
    });
  });

  describe('Initial State', () => {
    test('renders with pre-populated name from state', async () => {
      renderDetailsStep({
        details: {
          ...initialState.details,
          blueprint: {
            ...initialState.details.blueprint,
            name: 'My Custom Blueprint',
          },
        },
      });

      const input = await screen.findByRole('textbox', {
        name: /blueprint name/i,
      });
      expect(input).toHaveValue('My Custom Blueprint');
    });

    test('renders with pre-populated description from state', async () => {
      renderDetailsStep({
        details: {
          ...initialState.details,
          blueprint: {
            ...initialState.details.blueprint,
            description: 'A detailed description',
          },
        },
      });

      const input = await screen.findByRole('textbox', {
        name: /blueprint description/i,
      });
      expect(input).toHaveValue('A detailed description');
    });
  });

  describe('State Updates', () => {
    test('updates store when name is changed', async () => {
      const { store } = renderDetailsStep();
      const user = createUser();

      await enterBlueprintName(user, 'New Blueprint Name');

      const state = store.getState();
      expect(state.wizard.details.blueprint.name).toBe('New Blueprint Name');
    });

    test('updates store when description is changed', async () => {
      const { store } = renderDetailsStep();
      const user = createUser();

      await enterBlueprintDescription(user, 'New description');

      const state = store.getState();
      expect(state.wizard.details.blueprint.description).toBe(
        'New description',
      );
    });

    test('sets isCustomName when name is changed', async () => {
      const { store } = renderDetailsStep();
      const user = createUser();

      expect(store.getState().wizard.details.blueprint.isCustomName).toBe(
        false,
      );

      await enterBlueprintName(user, 'Custom Name');

      expect(store.getState().wizard.details.blueprint.isCustomName).toBe(true);
    });
  });

  describe('Form submission', () => {
    test('pressing Enter in name input does not trigger page reload', async () => {
      const { store } = renderDetailsStep();
      const user = createUser();

      const nameInput = await screen.findByRole('textbox', {
        name: /blueprint name/i,
      });
      await clearWithWait(user, nameInput);
      await typeWithWait(user, nameInput, 'custom-blueprint-name{Enter}');

      expect(
        screen.getByRole('heading', { name: /Details/i }),
      ).toBeInTheDocument();
      expect(nameInput).toBeInTheDocument();
      expect(store.getState().wizard.details.blueprint.name).toBe(
        'custom-blueprint-name',
      );
    });

    test('pressing Enter in description input does not trigger page reload', async () => {
      const { store } = renderDetailsStep();
      const user = createUser();

      const descriptionInput = await screen.findByRole('textbox', {
        name: /blueprint description/i,
      });
      await typeWithWait(user, descriptionInput, 'Test description{Enter}');

      expect(
        screen.getByRole('heading', { name: /Details/i }),
      ).toBeInTheDocument();
      expect(descriptionInput).toBeInTheDocument();
      expect(store.getState().wizard.details.blueprint.description).toBe(
        'Test description',
      );
    });
  });
});
