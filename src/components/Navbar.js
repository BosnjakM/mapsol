import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Button, Container, Box, IconButton, useScrollTrigger, useMediaQuery, useTheme, LinearProgress, Tooltip } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import HomeIcon from '@mui/icons-material/Home';
import CodeIcon from '@mui/icons-material/Code';
import ArticleIcon from '@mui/icons-material/Article';
import ContactsIcon from '@mui/icons-material/Contacts';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ComputerIcon from '@mui/icons-material/Computer';
import Logo from './Logo';
import { useColorMode } from '../ThemeContext';

// Navbar with consistent styling
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const theme = useTheme();
  const { toggleColorMode, mode } = useColorMode();
  // Sieben Menüpunkte: unter 1200 px Breite das Handy-Menü zeigen
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const isDark = mode === 'dark';
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const location = useLocation();
  const [ueberVideo, setUeberVideo] = useState(false);
  // Über dem Video der Startseite und im Dunkelmodus: Navigation mit weisser Schrift
  const weiss = ueberVideo || isDark;
  
  // Detect if page is scrolled
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 100,
  });

  // Calculate scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollableHeight = documentHeight - windowHeight;
      const progress = scrollableHeight > 0 ? (scrollTop / scrollableHeight) * 100 : 0;
      setScrollProgress(progress);
      // Startseite: Navigation liegt durchsichtig über dem Video, bis man daran vorbei scrollt
      setUeberVideo(location.pathname === '/' && scrollTop < windowHeight - 120);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [location.pathname]);

  // Oben (nicht gescrollt) nimmt die Leiste die Farbe der Seite darunter an,
  // damit sie nicht als grauer/weisser Balken absticht. Beim Scrollen bleibt sie wie bisher.
  const [kopfFarbe, setKopfFarbe] = useState(null);
  useEffect(() => {
    const messen = () => {
      const kopf = document.querySelector('header');
      if (!kopf) return;
      const unten = kopf.getBoundingClientRect().bottom + 2;
      const farbe = document.elementsFromPoint(window.innerWidth / 2, unten)
        .filter((el) => !kopf.contains(el))
        .map((el) => getComputedStyle(el).backgroundColor)
        .find((c) => c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c));
      setKopfFarbe(farbe || null);
    };
    const t1 = setTimeout(messen, 50);
    const t2 = setTimeout(messen, 600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [location.pathname, mode]);

  // Close drawer when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const menuItems = [
    { text: 'Home', path: '/' },
    { text: 'KI-Automatisierung', path: '/automatisierung-fuer-kmu' },
    { text: 'IT-Betreuung', path: '/it-betreuung-kmu' },
    { text: 'Leistungen', path: '/services' },
    { text: 'Ratgeber', path: '/ratgeber' },
    { text: 'Über uns', path: '/ueber-uns' },
    { text: 'Kontakt', path: '/kontakt' },
  ];

  const activeRoute = (path) => location.pathname === path;

  return (
    <>
      {/* Scroll Progress Bar */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          zIndex: 1301,
          backgroundColor: 'transparent',
        }}
      >
        <LinearProgress
          aria-label="Lesefortschritt"
          variant="determinate"
          value={scrollProgress}
          sx={{
            height: '3px',
            backgroundColor: 'transparent',
            '& .MuiLinearProgress-bar': {
              background: 'linear-gradient(90deg, #0088ff, #ff5500)',
              transition: 'transform 0.1s linear',
            },
          }}
        />
      </Box>
      <AppBar 
        position="sticky" 
        elevation={8} 
        sx={{ 
          transition: 'all 0.3s ease',
          backdropFilter: ueberVideo || (!trigger && kopfFarbe) ? 'none' : 'saturate(180%) blur(16px)',
          WebkitBackdropFilter: ueberVideo || (!trigger && kopfFarbe) ? 'none' : 'saturate(180%) blur(16px)',
          background: ueberVideo ? 'transparent' : (!trigger && kopfFarbe ? kopfFarbe : (isDark ? 'rgba(10, 10, 15, 0.8)' : 'rgba(255, 255, 255, 0.78)')),
          borderBottom: '1px solid',
          borderColor: ueberVideo ? 'rgba(255, 255, 255, 0.14)' : (!trigger && kopfFarbe ? 'transparent' : (isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)')),
          boxShadow: trigger && !ueberVideo
            ? (isDark ? '0 8px 30px -12px rgba(0, 0, 0, 0.5)' : '0 8px 30px -14px rgba(15, 23, 42, 0.18)')
            : 'none',
        }}
      >
      <Container maxWidth="lg">
        <Toolbar sx={{ py: trigger ? 0.5 : { xs: 0.8, md: 1.5 }, px: { xs: 1, sm: 2 } }}>
          <motion.div
            whileHover={{ scale: isSmallMobile ? 1 : 1.05 }}
            style={{ flexGrow: 1 }}
          >
            <Logo hell={weiss} />
          </motion.div>

          {/* Desktop menu */}
          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {/* Am Desktop führt das Logo zur Startseite, darum ohne «Home» */}
              {menuItems.filter((item) => item.path !== '/').map((item) => (
                <Button
                  key={item.text}
                  color="primary"
                  component={RouterLink}
                  to={item.path}
                  sx={{ 
                    mx: 0.75,
                    whiteSpace: 'nowrap',
                    fontWeight: 600,
                    ...(weiss && { color: activeRoute(item.path) ? '#fff' : 'rgba(255,255,255,0.82)', '&:hover': { color: '#fff' } }),
                    position: 'relative',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      bottom: 0,
                      left: '20%',
                      width: activeRoute(item.path) ? '60%' : '0%',
                      height: '3px',
                      background: 'linear-gradient(90deg, #0088ff, #ff5500)',
                      borderRadius: '3px',
                      transition: 'width 0.3s ease',
                    },
                    '&:hover::after': {
                      width: '60%',
                    }
                  }}
                >
                  {item.text}
                </Button>
              ))}
              <Tooltip title={isDark ? 'Light Mode' : 'Dark Mode'} arrow>
                <IconButton
                  onClick={toggleColorMode}
                  aria-label={isDark ? 'Hellen Modus einschalten' : 'Dunklen Modus einschalten'}
                  sx={{ 
                    ml: 1,
                    color: weiss ? 'rgba(255,255,255,0.85)' : (isDark ? '#f59e0b' : '#64748b'),
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      color: isDark ? '#fbbf24' : '#0088ff',
                      background: isDark ? 'rgba(245, 158, 11, 0.1)' : 'rgba(0, 136, 255, 0.08)',
                    },
                  }}
                >
                  <motion.div
                    key={mode}
                    initial={{ rotate: -30, scale: 0.8, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    style={{ display: 'flex' }}
                  >
                    {isDark ? <LightModeIcon /> : <DarkModeIcon />}
                  </motion.div>
                </IconButton>
              </Tooltip>
              <Button
                variant="contained"
                color="secondary"
                component={RouterLink}
                to="/kontakt"
                sx={{
                  ml: 2,
                  px: 3,
                  minHeight: 44,
                  borderRadius: 0,
                  boxShadow: 'none',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  '&:hover': { boxShadow: 'none' },
                }}
              >
                Kostenloses Erstgespräch
              </Button>
            </Box>
          )}

          {/* Mobile menu toggle */}
          {isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <IconButton
                onClick={toggleColorMode}
                  aria-label={isDark ? 'Hellen Modus einschalten' : 'Dunklen Modus einschalten'}
                sx={{ 
                  color: weiss ? 'rgba(255,255,255,0.85)' : (isDark ? '#f59e0b' : '#64748b'),
                  width: 40,
                  height: 40,
                }}
              >
                {isDark ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
              </IconButton>
              <IconButton 
                edge="end" 
                color="primary" 
                aria-label="Menü öffnen"
                onClick={() => setIsOpen(true)}
                sx={{
                  width: 40,
                  height: 40,
                  ...(weiss && { color: '#fff' }),
                }}
              >
                <MenuIcon />
              </IconButton>
            </Box>
          )}
        </Toolbar>
      </Container>

      {/* Mobile menu drawer */}
      <Drawer
        anchor="right"
        open={isOpen}
        onClose={() => setIsOpen(false)}
        transitionDuration={{ enter: 300, exit: 200 }}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 300 },
            backgroundColor: isDark ? 'rgba(12, 12, 18, 0.98)' : 'rgba(252, 252, 255, 0.98)',
            backdropFilter: 'blur(10px)',
            pt: 2
          }
        }}
      >
        <Box
          sx={{ 
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 3,
            pb: 2,
            borderBottom: '1px solid rgba(0, 0, 0, 0.08)'
          }}
        >
          <Logo />
          <IconButton 
            onClick={() => setIsOpen(false)}
            aria-label="Menü schliessen"
            color="primary"
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Box
          sx={{ width: '100%' }}
          role="presentation"
        >
          <List>
            {menuItems.map((item) => (
              <ListItem 
                button 
                component={RouterLink} 
                to={item.path} 
                key={item.text}
                selected={activeRoute(item.path)}
                onClick={() => setIsOpen(false)}
                sx={{
                  py: 2,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(0, 136, 255, 0.1)',
                    color: 'primary.main',
                    borderLeft: '4px solid',
                    borderColor: 'primary.main',
                  }
                }}
              >
                <ListItemIcon
                  sx={{
                    color: activeRoute(item.path) ? 'primary.main' : 'inherit',
                    minWidth: 45
                  }}
                >
                  {item.text === 'Home' && <HomeIcon />}
                  {item.text === 'KI-Automatisierung' && <AutoAwesomeIcon />}
                  {item.text === 'IT-Betreuung' && <ComputerIcon />}
                  {item.text === 'Leistungen' && <CodeIcon />}
                  {item.text === 'Ratgeber' && <ArticleIcon />}
                  {item.text === 'Über uns' && <InfoOutlinedIcon />}
                  {item.text === 'Kontakt' && <ContactsIcon />}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{
                    fontWeight: activeRoute(item.path) ? 600 : 400
                  }}
                />
              </ListItem>
            ))}
            <ListItem 
              button 
              component={RouterLink} 
              to="/kontakt" 
              sx={{
                mt: 2,
                py: 2,
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: 'primary.dark',
                }
              }}
            >
              <ListItemIcon sx={{ color: 'white', minWidth: 45 }}>
                <ContactsIcon />
              </ListItemIcon>
              <ListItemText 
                primary="Kostenloses Erstgespräch" 
                primaryTypographyProps={{
                  fontWeight: 600
                }}
              />
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </AppBar>
    </>
  );
};

export default Navbar; 