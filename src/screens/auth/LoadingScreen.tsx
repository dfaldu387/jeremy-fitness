import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, Animated, Appearance, Image } from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { LocalGetHelper, LocalSetHelper } from '@helper';
import { StorageAuthKey } from '../../helper/StorageKey';
import { moderateScale } from 'react-native-size-matters';
import { Colors, Fonts } from '@styles';
import gifs from '@gifs/index';
import { useAuthMe } from '@customHooks';
import FastImage from 'react-native-fast-image';
import { SEBg } from '@svgs/index';

const LoadingScreen = () => {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const [loaded, setLoaded] = useState(false);
  const [storageReady, setStorageReady] = useState(false);
  const [token, setToken] = useState<string | undefined>(undefined);
  const { getUser } = useAuthMe();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bgFadeAnim = useRef(new Animated.Value(0)).current;
  const colorScheme = Appearance.getColorScheme();

  // Initialize storage and get token on mount
  useEffect(() => {
    const initStorage = async () => {
      await LocalGetHelper.ensureInitialized();
      const storedToken = await LocalGetHelper.loginKeyAsync();
      setToken(storedToken);
      setStorageReady(true);
    };
    initStorage();
  }, []);

  const particleHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Particle Interaction</title>
<style>
  body, html {
    margin: 0;
    padding: 0;
    overflow: hidden;
    width: 100%;
    height: 100%;
    touch-action: none;
    background: ${theme.appBackground};
  }
  canvas {
    display: block;
    position: absolute;
    top: 0; left: 0;
  }
</style>
</head>
<body>
<canvas id="particles"></canvas>
<script>
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');

  const particleLineColor = "${colorScheme === 'light' ? 'rgba(138, 114, 114, 0.3)' : 'rgba(255, 255, 255, 0.3)'}";

  let particles = [];
  let rippleCircles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particles = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      radius: Math.random() * 2 + 1.5
    }));
  }

  window.addEventListener('resize', resize);
  resize();

  // Repel particles from touch/click
  function repelParticles(x, y) {
    particles.forEach(p => {
      const dx = p.x - x;
      const dy = p.y - y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 200) { // Increased touch area from 120 → 200
        const force = (200 - dist) / 200;
        const angle = Math.atan2(dy, dx);
        p.vx += Math.cos(angle) * force * 6;
        p.vy += Math.sin(angle) * force * 6;
      }
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw particles
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    });

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = particleLineColor;
          ctx.stroke();
        }
      }
    }

    // Draw green ripple effect
    rippleCircles.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.fillStyle = "${colorScheme === 'light' ? "rgba(236, 227, 227, 0.3)" : "rgba(19, 18, 18, 0.3)"}";
      ctx.fill();
      r.radius += 4; // expand
      r.alpha -= 0.03; // fade
      if (r.alpha <= 0) rippleCircles.splice(idx, 1);
    });

    requestAnimationFrame(draw);
  }

  draw();

  function createRipple(x, y) {
    rippleCircles.push({ x, y, radius: 60, alpha: 0.6 }); 
    repelParticles(x, y);
  }

  window.addEventListener('click', e => createRipple(e.clientX, e.clientY));
  window.addEventListener('touchstart', e => {
    const t = e.touches[0];
    createRipple(t.clientX, t.clientY);
  });

  window.addEventListener('dblclick', e => e.preventDefault());
  window.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
</script>
</body>
</html>
`;

  const widthAnim = scaleAnim.interpolate({
    inputRange: [1, 1],
    outputRange: [320, 320],
    extrapolate: 'clamp'
  });

  useEffect(() => {
    if (loaded) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 0.3,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(bgFadeAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
          Animated.timing(bgFadeAnim, { toValue: 0.2, duration: 3000, useNativeDriver: true }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 1.2, duration: 5000, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1, duration: 5000, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [loaded]);

  useEffect(() => {
    // Only start navigation timer after storage is ready
    if (!storageReady) return;

    const timer = setTimeout(() => {
      handleNavigation();
    }, 4500);
    return () => clearTimeout(timer);
  }, [storageReady]);

  const getOnboardingScreen = async () => {
    const isCompleted = await LocalGetHelper.isOnboardingCompletedAsync();

    if (isCompleted) {
      return null;
    }

    const savedScreen = await LocalGetHelper.getOnboardingScreenAsync();
    if (savedScreen) {
      return savedScreen;
    }

    const step = await LocalGetHelper.getOnboardingStepAsync();

    if (step >= 0) {
      if (step > 0) {
        return 'WelcomeStep';
      } else {
        return 'Welcome';
      }
    }

    return null;
  };

  const handleNavigation = async () => {
    const onboardingScreen = await getOnboardingScreen();

    if (token) {
      if (onboardingScreen) {
        navigation.reset({ index: 0, routes: [{ name: onboardingScreen }] });
      } else {
        await fetchUser();
      }
    } else {
      if (onboardingScreen) {
        navigation.reset({ index: 0, routes: [{ name: onboardingScreen }] });
      } else {
        navigation.reset({ index: 0, routes: [{ name: 'IntroScreen' }] });
      }
    }
  };

  const clearUserSession = () => {
    LocalSetHelper.deleteKeys([
      StorageAuthKey.Login,
      StorageAuthKey.UserProfile,
      StorageAuthKey.UserDetails,
      StorageAuthKey.UserLocal,
    ]);
  };

  const fetchUser = async () => {
    if (!token) {
      clearUserSession();
      navigation.reset({ index: 0, routes: [{ name: 'IntroScreen' }] });
      return;
    }

    try {
      const res = await getUser(token);

      if (res.status === true) {
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
      } else {
        clearUserSession();
        navigation.reset({ index: 0, routes: [{ name: 'IntroScreen' }] });
      }
    } catch (err) {
      clearUserSession();
      navigation.reset({ index: 0, routes: [{ name: 'IntroScreen' }] });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.appBackground }]}>
      <WebView
        originWhitelist={['*']}
        source={{ html: particleHTML }}
        style={styles.webView}
        scrollEnabled={false}
        onLoad={() => setLoaded(true)}
      />
      <View style={styles.overlayContainer}>
        <View style={styles.logoTopContainer}>
          <View style={styles.logoContainer}>
            <Animated.View style={{ transform: [{ scale: scaleAnim }], opacity: bgFadeAnim, width: widthAnim }}>
              <SEBg width={moderateScale(310)} height={moderateScale(220)}
                style={styles.bgLogoStyle}
                preserveAspectRatio="xMidYMid meet" />
            </Animated.View>
            <FastImage
              source={gifs.Loading}
              style={styles.loadingGif}
              resizeMode={FastImage.resizeMode.contain}
            />
          </View>
        </View>
        <Text style={styles.versionText}>Version 1.0</Text>
      </View>
    </View>
  );
};

export default LoadingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  overlayContainer: {
    ...StyleSheet.absoluteFillObject,
    marginTop: moderateScale(100),
    alignItems: 'center',
  },
  versionText: {
    position: 'absolute',
    bottom: moderateScale(50),
    color: Colors.gray,
    fontSize: moderateScale(14),
    fontFamily: Fonts.RobotoMedium
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  logoTopContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgLogoStyle: {
    left: -10,
  },
  animatedLogoContainer: {
    marginRight: moderateScale(9),
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingGif: {
    width: moderateScale(60),
    height: moderateScale(60),
    position: 'absolute',
  },
});
