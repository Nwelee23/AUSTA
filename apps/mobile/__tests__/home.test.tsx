import { screen, fireEvent, waitFor } from '@testing-library/react-native';
import HomeScreen from '../app/(client)/home';
import { getCategories } from '../src/api/categories';
import { useAuthStore } from '../src/store/auth-store';
import { renderWithProviders } from '../src/test/test-utils';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock('../src/api/categories', () => ({
  getCategories: jest.fn(),
}));

const mockCategories = [
  { id: 'cat-1', nameAr: 'سباك', icon: '🔧', isActive: true, sortOrder: 1 },
  { id: 'cat-2', nameAr: 'كهربائي', icon: '⚡', isActive: true, sortOrder: 2 },
];

describe('HomeScreen', () => {
  beforeEach(() => {
    mockPush.mockClear();
    (getCategories as jest.Mock).mockReset();
    useAuthStore.setState({ token: null, user: null, hasHydrated: true });
  });

  it('greets the logged-in user and renders service categories', async () => {
    (getCategories as jest.Mock).mockResolvedValue(mockCategories);
    useAuthStore.setState({
      user: {
        id: 'u1',
        phone: '07701234567',
        name: 'أحمد',
        role: 'client' as any,
        isActive: true,
        isVerified: true,
        createdAt: '',
        updatedAt: '',
      },
    });

    await renderWithProviders(<HomeScreen />);

    expect(screen.getByText('أهلاً، أحمد 👋')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('سباك')).toBeTruthy();
      expect(screen.getByText('كهربائي')).toBeTruthy();
    });
  });

  it('navigates to /search with the selected category', async () => {
    (getCategories as jest.Mock).mockResolvedValue(mockCategories);

    await renderWithProviders(<HomeScreen />);

    await waitFor(() => screen.getByText('سباك'));
    await fireEvent.press(screen.getByText('سباك'));

    expect(mockPush).toHaveBeenCalledWith({ pathname: '/search', params: { categoryId: 'cat-1' } });
  });

  it('navigates to /search with the entered search query', async () => {
    (getCategories as jest.Mock).mockResolvedValue(mockCategories);

    await renderWithProviders(<HomeScreen />);

    await fireEvent.changeText(screen.getByPlaceholderText('ابحث عن خدمة، حِرفي، أو منطقة...'), 'الكوفة');
    await fireEvent.press(screen.getByText('بحث'));

    expect(mockPush).toHaveBeenCalledWith({ pathname: '/search', params: { search: 'الكوفة' } });
  });
});
