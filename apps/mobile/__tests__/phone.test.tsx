import { screen, fireEvent, waitFor } from '@testing-library/react-native';
import PhoneScreen from '../app/(auth)/phone';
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

describe('PhoneScreen', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    (login as jest.Mock).mockReset();
  });

  it('shows a validation error for an invalid phone number', async () => {
    await renderWithProviders(<PhoneScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText('07xxxxxxxxx'), '12345');
    await fireEvent.press(screen.getByText('دخول'));

    expect(screen.getByText('رقم الموبايل غير صحيح (مثال: 07801234567)')).toBeTruthy();
    expect(login).not.toHaveBeenCalled();
  });

  it('logs in and navigates home for a valid phone number', async () => {
    (login as jest.Mock).mockResolvedValue({
      accessToken: 'token',
      user: { id: '1', phone: '07701234567', name: 'تجربة', role: 'client' },
      isNewUser: false,
    });

    await renderWithProviders(<PhoneScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText('07xxxxxxxxx'), '07701234567');
    await fireEvent.press(screen.getByText('دخول'));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/home');
    });

    expect((login as jest.Mock).mock.calls[0][0]).toEqual({ phone: '07701234567', role: 'client' });
  });
});
