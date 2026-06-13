import { screen, fireEvent, waitFor } from '@testing-library/react-native';
import PhoneScreen from '../app/(auth)/phone';
import { sendOtp } from '../src/api/auth';
import { renderWithProviders } from '../src/test/test-utils';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useLocalSearchParams: () => ({ role: 'client' }),
}));

jest.mock('../src/api/auth', () => ({
  sendOtp: jest.fn(),
}));

describe('PhoneScreen', () => {
  beforeEach(() => {
    mockPush.mockClear();
    (sendOtp as jest.Mock).mockReset();
  });

  it('shows a validation error for an invalid phone number', async () => {
    await renderWithProviders(<PhoneScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText('07xxxxxxxxx'), '12345');
    await fireEvent.press(screen.getByText('إرسال رمز التحقق'));

    expect(screen.getByText('رقم الموبايل غير صحيح (مثال: 07801234567)')).toBeTruthy();
    expect(sendOtp).not.toHaveBeenCalled();
  });

  it('sends the OTP and navigates to /otp for a valid phone number', async () => {
    (sendOtp as jest.Mock).mockResolvedValue({});

    await renderWithProviders(<PhoneScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText('07xxxxxxxxx'), '07701234567');
    await fireEvent.press(screen.getByText('إرسال رمز التحقق'));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith({
        pathname: '/otp',
        params: { phone: '07701234567', role: 'client' },
      });
    });

    expect((sendOtp as jest.Mock).mock.calls[0][0]).toEqual({ phone: '07701234567' });
  });
});
