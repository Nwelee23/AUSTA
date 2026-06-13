import { render, screen, fireEvent } from '@testing-library/react-native';
import WelcomeScreen from '../app/(auth)/welcome';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe('WelcomeScreen', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('renders the Arabic branding and role buttons', async () => {
    await render(<WelcomeScreen />);

    expect(screen.getByText('أُسطى')).toBeTruthy();
    expect(screen.getByText('منصة تربطك بأفضل الحِرفيين في النجف')).toBeTruthy();
    expect(screen.getByText('أبحث عن حِرفي')).toBeTruthy();
    expect(screen.getByText('أنا حِرفي وأقدّم خدمة')).toBeTruthy();
  });

  it('navigates to /phone with the client role', async () => {
    await render(<WelcomeScreen />);

    await fireEvent.press(screen.getByText('أبحث عن حِرفي'));

    expect(mockPush).toHaveBeenCalledWith({ pathname: '/phone', params: { role: 'client' } });
  });

  it('navigates to /phone with the craftsman role', async () => {
    await render(<WelcomeScreen />);

    await fireEvent.press(screen.getByText('أنا حِرفي وأقدّم خدمة'));

    expect(mockPush).toHaveBeenCalledWith({ pathname: '/phone', params: { role: 'craftsman' } });
  });
});
