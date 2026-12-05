import React, { useEffect, useState } from 'react';
import * as Facebook from 'expo-auth-session/providers/facebook';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { StatusBar } from 'expo-status-bar';
import {
  Platform,
  StatusBar as RNStatusBar,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import BottomNavigation from './src/components/BottomNavigation';
import CustomButton from './src/components/CustomButton';
import { COLORS } from './src/constants/colors';
import {
  COMMON_STYLES,
  RADIUS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from './src/constants/styles';
import AddProductScreen from './src/screens/AddProductScreen';
import AIRecommendations from './src/screens/AIRecommendations';
import BuyerMarketplace from './src/screens/BuyerMarketplace';
import FarmerDashboard from './src/screens/FarmerDashboard';
import ImpactDashboard from './src/screens/ImpactDashboard';
import LoginScreen from './src/screens/LoginScreen';
import MyListingsScreen from './src/screens/MyListingsScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ProductDetails from './src/screens/ProductDetails';
import ProfileScreen from './src/screens/ProfileScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import RoleSelectionScreen from './src/screens/RoleSelectionScreen';
import SplashScreen from './src/screens/SplashScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import {
  formatFirebaseError,
  loginUser,
  loginWithFacebookCredential,
  loginWithGoogleCredential,
  logoutUser,
  registerUser,
  resetPassword,
  subscribeToAuthChanges,
  updateUserProfile,
} from './src/services/authService';
import {
  isFacebookOAuthConfigured,
  isFirebaseConfigured,
  isGoogleOAuthConfigured,
  oauthConfig,
} from './src/services/firebase';

WebBrowser.maybeCompleteAuthSession();

const FARMER_TABS = [
  { key: 'home', label: 'Home', icon: '⌂' },
  { key: 'listings', label: 'Listings', icon: '▤' },
  { key: 'orders', label: 'Orders', icon: '☷' },
  { key: 'profile', label: 'Profile', icon: '☺' },
];

const INITIAL_FARMER_LISTINGS = [
  {
    id: 'farm-1',
    name: 'Fresh Tomatoes',
    category: 'Vegetables',
    quantityKg: 45,
    pricePerKg: 320,
    qualityGrade: 'Grade A',
    harvestDate: '2026-12-04',
    availableUntil: '2026-12-07',
    location: 'Kandy',
    farmName: 'Green Valley Farm',
    farmerRating: '4.8',
    description:
      'Vine-ripened red tomatoes harvested fresh in Kandy, ideal for households and local restaurants.',
    imageEmoji: '🍅',
    imageUri: '',
    status: 'Available',
  },
  {
    id: 'farm-2',
    name: 'Fresh Lettuce',
    category: 'Vegetables',
    quantityKg: 15,
    pricePerKg: 280,
    qualityGrade: 'Surplus Rescue',
    harvestDate: '2026-12-05',
    availableUntil: '2026-12-06',
    location: 'Nuwara Eliya',
    farmName: 'Highland Greens',
    farmerRating: '4.9',
    description:
      'Crisp highland iceberg and butter lettuce picked this morning and priced for quick rescue.',
    imageEmoji: '🥬',
    imageUri: '',
    status: 'Available',
  },
  {
    id: 'farm-3',
    name: 'Organic Carrots',
    category: 'Vegetables',
    quantityKg: 60,
    pricePerKg: 350,
    qualityGrade: 'Grade A',
    harvestDate: '2026-12-03',
    availableUntil: '2026-12-09',
    location: 'Dambulla',
    farmName: 'Sunrise Harvest',
    farmerRating: '4.7',
    description:
      'Sweet, crunchy carrots grown naturally with zero synthetic pesticides.',
    imageEmoji: '🥕',
    imageUri: '',
    status: 'Available',
  },
];

const INITIAL_BUYER_PRODUCTS = [
  ...INITIAL_FARMER_LISTINGS,
  {
    id: 'buy-4',
    name: 'Ripe Ambul Bananas',
    category: 'Fruits',
    quantityKg: 28,
    pricePerKg: 240,
    qualityGrade: 'Surplus Rescue',
    harvestDate: '2026-12-04',
    availableUntil: '2026-12-06',
    location: 'Colombo',
    farmName: 'Kelani Orchard',
    farmerRating: '4.8',
    description:
      'Naturally ripened sweet Ambul bananas from surplus weekly harvest, ready for same-day pickup.',
    imageEmoji: '🍌',
    imageUri: '',
    status: 'Available',
  },
  {
    id: 'buy-5',
    name: 'Red Nadu Rice',
    category: 'Grains',
    quantityKg: 80,
    pricePerKg: 210,
    qualityGrade: 'Grade A',
    harvestDate: '2026-12-01',
    availableUntil: '2026-12-20',
    location: 'Dambulla',
    farmName: 'Rajarata Cooperative',
    farmerRating: '4.9',
    description:
      'Clean, sun-dried Red Nadu paddy milled directly by local smallholder growers.',
    imageEmoji: '🌾',
    imageUri: '',
    status: 'Available',
  },
];

const INITIAL_FARMER_ORDERS = [
  {
    id: 'ord-101',
    buyerName: 'Green Leaf Bistro',
    itemName: 'Fresh Lettuce',
    quantityKg: 10,
    totalLkr: 2800,
    status: 'Pending Pickup',
  },
  {
    id: 'ord-102',
    buyerName: 'Nimal Perera',
    itemName: 'Fresh Tomatoes',
    quantityKg: 8,
    totalLkr: 2560,
    status: 'Confirmed',
  },
  {
    id: 'ord-103',
    buyerName: 'City Fresh Mart',
    itemName: 'Organic Carrots',
    quantityKg: 20,
    totalLkr: 7000,
    status: 'Pending Pickup',
  },
];

const INITIAL_BUYER_ORDERS = [
  {
    id: 'b-ord-1',
    productId: 'buy-5',
    productName: 'Red Nadu Rice',
    farmName: 'Rajarata Cooperative',
    location: 'Dambulla',
    quantityKg: 5,
    pricePerKg: 210,
    totalLkr: 1050,
    orderDate: '2026-12-04',
    imageEmoji: '🌾',
    status: 'Completed',
  },
];

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [authOrigin, setAuthOrigin] = useState('login');
  const [user, setUser] = useState(null);
  const [pendingRegistration, setPendingRegistration] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Farmer state
  const [farmerListings, setFarmerListings] = useState(INITIAL_FARMER_LISTINGS);
  const [farmerOrders, setFarmerOrders] = useState(INITIAL_FARMER_ORDERS);
  const [farmerTab, setFarmerTab] = useState('home');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState('');

  // Buyer state
  const [buyerProducts, setBuyerProducts] = useState(INITIAL_BUYER_PRODUCTS);
  const [buyerOrders, setBuyerOrders] = useState(INITIAL_BUYER_ORDERS);
  const [buyerTab, setBuyerTab] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [lastPlacedOrderId, setLastPlacedOrderId] = useState('');
  const [favorites, setFavorites] = useState({ 'farm-1': true });
  const [overlayScreen, setOverlayScreen] = useState('');

  const [_googleRequest, googleResponse, promptGoogleAsync] =
    Google.useIdTokenAuthRequest({
      clientId: oauthConfig.googleWebClientId || 'unconfigured',
      androidClientId: oauthConfig.googleAndroidClientId || 'unconfigured',
      iosClientId: oauthConfig.googleIosClientId || 'unconfigured',
    });

  const [_fbRequest, facebookResponse, promptFacebookAsync] =
    Facebook.useAuthRequest({
      clientId: oauthConfig.facebookAppId || 'unconfigured',
    });

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((profile) => {
      if (profile) {
        setUser(profile);
        setPendingRegistration(null);
        setCurrentScreen((prev) => {
          if (
            prev === 'splash' ||
            prev === 'welcome' ||
            prev === 'login' ||
            prev === 'register'
          ) {
            return profile.role ? 'home' : 'roleSelection';
          }
          return prev;
        });
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (googleResponse?.type === 'success') {
      const idToken =
        googleResponse.params?.id_token ||
        googleResponse.authentication?.idToken;
      if (idToken) {
        setAuthError('');
        setAuthLoading(true);
        loginWithGoogleCredential(idToken)
          .then((profile) => {
            setPendingRegistration(null);
            setUser(profile);
            setCurrentScreen(profile.role ? 'home' : 'roleSelection');
          })
          .catch((error) => setAuthError(formatFirebaseError(error)))
          .finally(() => setAuthLoading(false));
      }
    } else if (googleResponse?.type === 'error') {
      setAuthError('Google (Gmail) sign-in failed. Please try again.');
    }
  }, [googleResponse]);

  useEffect(() => {
    if (facebookResponse?.type === 'success') {
      const accessToken =
        facebookResponse.params?.access_token ||
        facebookResponse.authentication?.accessToken;
      if (accessToken) {
        setAuthError('');
        setAuthLoading(true);
        loginWithFacebookCredential(accessToken)
          .then((profile) => {
            setPendingRegistration(null);
            setUser(profile);
            setCurrentScreen(profile.role ? 'home' : 'roleSelection');
          })
          .catch((error) => setAuthError(formatFirebaseError(error)))
          .finally(() => setAuthLoading(false));
      }
    } else if (facebookResponse?.type === 'error') {
      setAuthError('Facebook verification failed. Please try again.');
    }
  }, [facebookResponse]);

  const handleGoogleAuthPress = async (origin) => {
    setAuthError('');
    setAuthOrigin(origin);
    if (!isFirebaseConfigured) {
      setAuthLoading(true);
      try {
        const profile = await loginWithGoogleCredential();
        setPendingRegistration(null);
        setUser(profile);
        setCurrentScreen(profile.role ? 'home' : 'roleSelection');
      } catch (error) {
        setAuthError(formatFirebaseError(error));
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!isGoogleOAuthConfigured) {
      setAuthError(
        'Google (Gmail) OAuth client IDs are not set in .env yet. Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (or Android/iOS client ID).'
      );
      return;
    }
    await promptGoogleAsync();
  };

  const handleFacebookAuthPress = async (origin) => {
    setAuthError('');
    setAuthOrigin(origin);
    if (!isFirebaseConfigured) {
      setAuthLoading(true);
      try {
        const profile = await loginWithFacebookCredential();
        setPendingRegistration(null);
        setUser(profile);
        setCurrentScreen(profile.role ? 'home' : 'roleSelection');
      } catch (error) {
        setAuthError(formatFirebaseError(error));
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!isFacebookOAuthConfigured) {
      setAuthError(
        'Facebook App ID is not set in .env yet. Add EXPO_PUBLIC_FACEBOOK_APP_ID to enable live Facebook verification.'
      );
      return;
    }
    await promptFacebookAsync();
  };

  const handleForgotPassword = async (email) => {
    try {
      return await resetPassword(email);
    } catch (error) {
      throw new Error(formatFirebaseError(error));
    }
  };

  const handleLoginSubmit = async ({ email, password }) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const profile = await loginUser({ email, password });
      setPendingRegistration(null);
      setUser(profile);
      setFarmerTab('home');
      setBuyerTab('home');
      setCurrentScreen(profile.role ? 'home' : 'roleSelection');
    } catch (error) {
      setAuthError(formatFirebaseError(error));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterContinue = (regData) => {
    setAuthError('');
    setAuthOrigin('register');
    setPendingRegistration({
      fullName: regData.fullName || regData.name,
      email: regData.email,
      password: regData.password,
    });
    setCurrentScreen('roleSelection');
  };

  const handleSelectRole = async (role) => {
    setAuthError('');
    setAuthLoading(true);
    try {
      if (pendingRegistration) {
        const createdProfile = await registerUser({
          fullName: pendingRegistration.fullName,
          email: pendingRegistration.email,
          password: pendingRegistration.password,
          role,
        });
        setUser(createdProfile);
        setPendingRegistration(null);
      } else if (user?.uid) {
        const updatedProfile = await updateUserProfile(user.uid, { role });
        setUser(updatedProfile || { ...user, role });
      }
      setFarmerTab('home');
      setBuyerTab('home');
      setIsAddingProduct(false);
      setSelectedProductId('');
      setOverlayScreen('');
      setCurrentScreen('home');
    } catch (error) {
      setAuthError(formatFirebaseError(error));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateUserProfile = async (updates) => {
    if (!user?.uid) {
      throw new Error('No signed-in user found.');
    }
    const updatedProfile = await updateUserProfile(user.uid, updates);
    if (updatedProfile) {
      setUser(updatedProfile);
    }
  };

  const handleLogout = async () => {
    setAuthError('');
    await logoutUser();
    setUser(null);
    setPendingRegistration(null);
    setIsAddingProduct(false);
    setSelectedProductId('');
    setOverlayScreen('');
    setCurrentScreen('login');
  };

  const handleOpenAddProduct = (categoryPreset = '') => {
    setSuggestedCategory(categoryPreset);
    setIsAddingProduct(true);
  };

  const handleAddProduct = (newProduct) => {
    const enrichedProduct = {
      ...newProduct,
      farmName: `${user?.name || 'Local'} Farm`,
      farmerRating: '4.9',
      description: `Fresh ${newProduct.name.toLowerCase()} harvested on ${newProduct.harvestDate} in ${newProduct.location}.`,
    };
    setFarmerListings((prev) => [enrichedProduct, ...prev]);
    setBuyerProducts((prev) => [enrichedProduct, ...prev]);
    setIsAddingProduct(false);
    setSuggestedCategory('');
    setFarmerTab('listings');
  };

  const handleToggleListingSold = (listingId) => {
    setFarmerListings((prev) =>
      prev.map((item) =>
        item.id === listingId
          ? {
              ...item,
              status: item.status === 'Sold' ? 'Available' : 'Sold',
            }
          : item
      )
    );
  };

  const handleRemoveListing = (listingId) => {
    setFarmerListings((prev) => prev.filter((item) => item.id !== listingId));
    setBuyerProducts((prev) => prev.filter((item) => item.id !== listingId));
  };

  const handleToggleOrderReady = (orderId) => {
    setFarmerOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              status:
                ord.status === 'Ready for Pickup'
                  ? 'Pending Pickup'
                  : 'Ready for Pickup',
            }
          : ord
      )
    );
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handlePlaceOrder = ({ product, quantity, totalPrice }) => {
    const newOrderId = `b-ord-${Date.now()}`;
    const newOrder = {
      id: newOrderId,
      productId: product.id,
      productName: product.name,
      farmName: product.farmName || 'Local Grower',
      location: product.location,
      quantityKg: quantity,
      pricePerKg: product.pricePerKg,
      totalLkr: totalPrice,
      orderDate: getTodayDateString(),
      imageEmoji: product.imageEmoji || '🌱',
      status: 'Confirmed',
    };

    setBuyerOrders((prev) => [newOrder, ...prev]);
    setBuyerProducts((prev) =>
      prev.map((item) => {
        if (item.id !== product.id) return item;
        const nextQty = Math.max(0, Number(item.quantityKg) - quantity);
        return {
          ...item,
          quantityKg: nextQty,
          status: nextQty === 0 ? 'Sold' : item.status,
        };
      })
    );
    setLastPlacedOrderId(newOrderId);
    setSelectedProductId('');
    setBuyerTab('orders');
  };

  const handleMarkOrderCompleted = (orderId) => {
    setBuyerOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: 'Completed' } : order
      )
    );
  };

  const handleCancelBuyerOrder = (orderId) => {
    const targetOrder = buyerOrders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status === 'Cancelled') {
      return;
    }

    setBuyerOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: 'Cancelled' } : order
      )
    );
    setBuyerProducts((prev) =>
      prev.map((item) =>
        item.id === targetOrder.productId
          ? {
              ...item,
              quantityKg:
                Number(item.quantityKg) + Number(targetOrder.quantityKg),
              status: 'Available',
            }
          : item
      )
    );
  };

  const renderProfileView = (roleLabel) => (
    <ProfileScreen
      userName={user?.name || `AgriRescue ${roleLabel}`}
      userEmail={user?.email || 'user@agrirescue.app'}
      userLocation={user?.location || ''}
      role={roleLabel}
      isFirebaseBacked={isFirebaseConfigured && Boolean(user?.uid)}
      onUpdateProfile={handleUpdateUserProfile}
      onOpenPrimaryWork={() => {
        if (roleLabel === 'Farmer') {
          setFarmerTab('listings');
        } else {
          setBuyerTab('home');
        }
      }}
      onOpenOrders={() => {
        if (roleLabel === 'Farmer') {
          setFarmerTab('orders');
        } else {
          setBuyerTab('orders');
        }
      }}
      onOpenAIRecommendations={() => setOverlayScreen('aiRecommendations')}
      onOpenImpactDashboard={() => setOverlayScreen('impactDashboard')}
      onSwitchRole={() => setCurrentScreen('roleSelection')}
      onLogout={handleLogout}
    />
  );

  const renderOverlayScreen = () => {
    const isFarmer = user?.role === 'Farmer';
    if (overlayScreen === 'aiRecommendations') {
      return (
        <AIRecommendations
          userRole={user?.role || 'Buyer'}
          items={isFarmer ? farmerListings : buyerProducts}
          onBack={() => setOverlayScreen('')}
          onApplyAction={(rec) => {
            setOverlayScreen('');
            if (isFarmer) {
              handleOpenAddProduct(rec.categoryTag || '');
            } else if (rec.productId) {
              setSelectedProductId(rec.productId);
            } else {
              setBuyerTab('home');
            }
          }}
        />
      );
    }

    if (overlayScreen === 'impactDashboard') {
      return (
        <ImpactDashboard
          orders={buyerOrders}
          listings={isFarmer ? farmerListings : buyerProducts}
          onBack={() => setOverlayScreen('')}
          onOpenMarketplace={() => {
            setOverlayScreen('');
            if (isFarmer) {
              setFarmerTab('listings');
            } else {
              setBuyerTab('home');
            }
          }}
        />
      );
    }

    return null;
  };

  const renderFarmerContent = () => {
    if (isAddingProduct) {
      return (
        <AddProductScreen
          initialCategory={suggestedCategory}
          onBack={() => {
            setIsAddingProduct(false);
            setSuggestedCategory('');
          }}
          onAddProduct={handleAddProduct}
        />
      );
    }

    if (farmerTab === 'listings') {
      return (
        <MyListingsScreen
          listings={farmerListings}
          onBack={() => setFarmerTab('home')}
          onAddProduce={() => handleOpenAddProduct('')}
          onToggleSold={handleToggleListingSold}
          onRemoveListing={handleRemoveListing}
        />
      );
    }

    if (farmerTab === 'orders') {
      return (
        <ScrollView
          style={styles.subScreen}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={TYPOGRAPHY.h2}>Active Orders</Text>
          <Text style={styles.subScreenCaption}>
            Sample incoming buyer orders for your listings.
          </Text>

          <View style={styles.ordersStack}>
            {farmerOrders.map((order) => {
              const isReady = order.status === 'Ready for Pickup';
              return (
                <View key={order.id} style={COMMON_STYLES.card}>
                  <View style={COMMON_STYLES.rowBetween}>
                    <Text style={TYPOGRAPHY.h3}>{order.buyerName}</Text>
                    <View
                      style={[
                        styles.orderStatusPill,
                        isReady && styles.orderReadyPill,
                      ]}
                    >
                      <Text
                        style={[
                          styles.orderStatusText,
                          isReady && styles.orderReadyText,
                        ]}
                      >
                        {order.status}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.orderMeta}>
                    {order.itemName} • {order.quantityKg} kg • LKR{' '}
                    {order.totalLkr.toLocaleString()}
                  </Text>
                  <CustomButton
                    title={isReady ? 'Revert to Pending' : 'Mark Ready'}
                    variant={isReady ? 'secondary' : 'outline'}
                    size="sm"
                    fullWidth={false}
                    onPress={() => handleToggleOrderReady(order.id)}
                    style={styles.orderActionBtn}
                  />
                </View>
              );
            })}
          </View>
        </ScrollView>
      );
    }

    if (farmerTab === 'profile') {
      return renderProfileView('Farmer');
    }

    return (
      <FarmerDashboard
        farmerName={user?.name || 'Farmer'}
        listings={farmerListings}
        activeOrdersCount={farmerOrders.length}
        onAddProduce={() => handleOpenAddProduct('')}
        onSeeAllListings={() => setFarmerTab('listings')}
        onSelectSuggestion={(tip) =>
          handleOpenAddProduct(tip.presetCategory || '')
        }
        onOpenProfile={() => setFarmerTab('profile')}
      />
    );
  };

  const renderBuyerContent = () => {
    if (selectedProductId) {
      const selectedProduct = buyerProducts.find(
        (p) => p.id === selectedProductId
      );
      return (
        <ProductDetails
          product={selectedProduct}
          isFavorite={Boolean(favorites[selectedProductId])}
          onToggleFavorite={toggleFavorite}
          onBack={() => setSelectedProductId('')}
          onPlaceOrder={handlePlaceOrder}
        />
      );
    }

    if (buyerTab === 'orders') {
      return (
        <OrdersScreen
          orders={buyerOrders}
          lastPlacedOrderId={lastPlacedOrderId}
          onMarkCompleted={handleMarkOrderCompleted}
          onCancelOrder={handleCancelBuyerOrder}
          onBrowseMarketplace={() => setBuyerTab('home')}
        />
      );
    }

    if (buyerTab === 'profile') {
      return renderProfileView('Buyer');
    }

    return (
      <BuyerMarketplace
        buyerName={user?.name || 'Buyer'}
        products={buyerProducts}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onSelectProduct={(item) => setSelectedProductId(item.id)}
      />
    );
  };

  const renderScreen = () => {
    if (currentScreen === 'splash') {
      return <SplashScreen onFinish={() => setCurrentScreen('welcome')} />;
    }

    if (currentScreen === 'welcome') {
      return (
        <WelcomeScreen
          onGetStarted={() => {
            setAuthError('');
            setCurrentScreen('login');
          }}
          onCreateAccount={() => {
            setAuthError('');
            setCurrentScreen('register');
          }}
        />
      );
    }

    if (currentScreen === 'login') {
      return (
        <LoginScreen
          loading={authLoading}
          authError={authError}
          onBack={() => {
            setAuthError('');
            setCurrentScreen('welcome');
          }}
          onLoginSuccess={handleLoginSubmit}
          onGoogleLogin={() => handleGoogleAuthPress('login')}
          onFacebookLogin={() => handleFacebookAuthPress('login')}
          onForgotPassword={handleForgotPassword}
          onNavigateToRegister={() => {
            setAuthError('');
            setCurrentScreen('register');
          }}
        />
      );
    }

    if (currentScreen === 'register') {
      return (
        <RegisterScreen
          loading={authLoading}
          authError={authError}
          onBack={() => {
            setAuthError('');
            setCurrentScreen('welcome');
          }}
          onRegisterSuccess={handleRegisterContinue}
          onGoogleRegister={() => handleGoogleAuthPress('register')}
          onFacebookRegister={() => handleFacebookAuthPress('register')}
          onNavigateToLogin={() => {
            setAuthError('');
            setCurrentScreen('login');
          }}
        />
      );
    }

    if (currentScreen === 'roleSelection') {
      return (
        <RoleSelectionScreen
          initialRole={user?.role || ''}
          userName={pendingRegistration?.fullName || user?.name || ''}
          loading={authLoading}
          authError={authError}
          onBack={() => {
            setAuthError('');
            setCurrentScreen(user?.uid ? 'home' : authOrigin);
          }}
          onConfirmRole={handleSelectRole}
        />
      );
    }

    if (overlayScreen) {
      return renderOverlayScreen();
    }

    if (user?.role === 'Farmer') {
      return (
        <View style={styles.homeContainer}>
          {renderFarmerContent()}
          {!isAddingProduct ? (
            <BottomNavigation
              tabs={FARMER_TABS}
              activeTab={farmerTab}
              onTabPress={setFarmerTab}
            />
          ) : null}
        </View>
      );
    }

    return (
      <View style={styles.homeContainer}>
        {renderBuyerContent()}
        {!selectedProductId ? (
          <BottomNavigation
            activeTab={buyerTab}
            onTabPress={(tabKey) => {
              setLastPlacedOrderId('');
              setBuyerTab(tabKey);
            }}
          />
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      {renderScreen()}
    </View>
  );
}

const TOP_INSET =
  Platform.OS === 'android' ? RNStatusBar.currentHeight || 24 : 48;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: TOP_INSET,
  },
  homeContainer: {
    flex: 1,
  },
  subScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  subScreenCaption: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    marginBottom: SPACING.base,
  },
  scrollContent: {
    padding: SPACING.base,
    paddingBottom: SPACING.xl,
  },
  primaryButton: {
    marginBottom: SPACING.sm,
  },
  ordersStack: {
    gap: SPACING.md,
  },
  orderStatusPill: {
    backgroundColor: '#FEF3DF',
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
  },
  orderReadyPill: {
    backgroundColor: COLORS.lightGreen,
  },
  orderStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9A5B09',
  },
  orderReadyText: {
    color: COLORS.primary,
  },
  orderMeta: {
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.xs,
  },
  orderActionBtn: {
    marginTop: SPACING.md,
  },
  profileCard: {
    ...COMMON_STYLES.card,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  profileAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.soft,
  },
  profileAvatarText: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: '800',
  },
  roleBadge: {
    marginTop: SPACING.sm,
  },
});
