import { screen, fireEvent } from '@testing-library/react-native';
import WelcomeScreen from '../app/(auth)/welcome';
import { renderWithProviders } from '../src/test/test-utils';

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

jest.mock('../src/api/auth', () => ({
  login: jest.fn(),
}));

describe('WelcomeScreen', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplace.mockClear();
  });

  it('renders the Arabic branding and role buttons', async () => {
    await renderWithProviders(<WelcomeScreen />);

    expect(screen.getByText('أُسطى')).toBeTruthy();
    expect(screen.getByText('منصة تربطك بأفضل الحِرفيين في النجف')).toBeTruthy();
    expect(screen.getByText('أبحث عن حِرفي')).toBeTruthy();
    expect(screen.getByText('أنا حِرفي وأقدّم خدمة')).toBeTruthy();
  });

  it('navigates to /phone with the client role', async () => {
    await renderWithProviders(<WelcomeScreen />);

    await fireEvent.press(screen.getByText('أبحث عن حِرفي'));

    expect(mockPush).toHaveBeenCalledWith({ pathname: '/email', params: { role: 'client' } });
  });

  it('navigates to /phone with the craftsman role', async () => {
    await renderWithProviders(<WelcomeScreen />);

    await fireEvent.press(screen.getByText('أنا حِرفي وأقدّم خدمة'));

    expect(mockPush).toHaveBeenCalledWith({ pathname: '/email', params: { role: 'craftsman' } });
  });
});
