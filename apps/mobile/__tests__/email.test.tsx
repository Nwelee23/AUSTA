import { screen, fireEvent, waitFor } from '@testing-library/react-native';
import EmailScreen from '../app/(auth)/email';
import { login } from '../src/api/auth';
import { renderWithProviders } from '../src/test/test-utils';

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, back: jest.fn() }),
  useLocalSearchParams: () => ({ role: 'client' }),
}));

jest.mock('../src/api/auth', () => ({
  login: jest.fn(),
}));

describe('EmailScreen', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    (login as jest.Mock).mockReset();
  });

  it('shows a validation error for an invalid email', async () => {
    await renderWithProviders(<EmailScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText('name@email.com'), 'not-an-email');
    await fireEvent.press(screen.getByText('دخول'));

    expect(screen.getByText('البريد الإلكتروني غير صحيح (مثال: name@email.com)')).toBeTruthy();
    expect(login).not.toHaveBeenCalled();
  });

  it('logs in and navigates home for a valid email', async () => {
    (login as jest.Mock).mockResolvedValue({
      accessToken: 'token',
      user: { id: '1', email: 'test@austa.iq', name: 'تجربة', role: 'client' },
      isNewUser: false,
    });

    await renderWithProviders(<EmailScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText('name@email.com'), 'Test@Austa.iq');
    await fireEvent.press(screen.getByText('دخول'));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/home');
    });

    expect((login as jest.Mock).mock.calls[0][0]).toEqual({ email: 'test@austa.iq', role: 'client' });
  });
});
