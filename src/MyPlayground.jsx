import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Rocket, Zap, Shield, Globe, Code, ArrowRight, Check, Menu, X, Play, Star, TrendingUp } from 'lucide-react';

export default function RocketSaaS() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);
  const scrollProgressRef = useRef(0);
  const canvasRef = useRef(null);
  const rocketRef = useRef(null);

  // Handle window resize for responsive design
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle scroll for rocket animation
  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight - windowHeight;
      const scrolled = window.scrollY;
      const progress = Math.min(scrolled / documentHeight, 1);
      setScrollProgress(progress);
      scrollProgressRef.current = progress; // Also update ref
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Three.js Scene Setup with Rocket
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 15;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xff6b35, 2, 50);
    pointLight1.position.set(0, -5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x00d9ff, 1.5, 50);
    pointLight2.position.set(5, 0, 5);
    scene.add(pointLight2);

    // Create Rocket
    const rocketGroup = new THREE.Group();
    
    const bodyGeometry = new THREE.ConeGeometry(0.5, 2.5, 8);
    const bodyMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x333333, shininess: 100 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.5;
    rocketGroup.add(body);

    const noseGeometry = new THREE.ConeGeometry(0.5, 1, 8);
    const noseMaterial = new THREE.MeshPhongMaterial({ color: 0xff6b35, emissive: 0xff6b35, emissiveIntensity: 0.3 });
    const nose = new THREE.Mesh(noseGeometry, noseMaterial);
    nose.position.y = 2;
    rocketGroup.add(nose);

    const finGeometry = new THREE.ConeGeometry(0.3, 0.8, 3);
    const finMaterial = new THREE.MeshPhongMaterial({ color: 0x00d9ff, emissive: 0x00d9ff, emissiveIntensity: 0.2 });
    
    for (let i = 0; i < 3; i++) {
      const fin = new THREE.Mesh(finGeometry, finMaterial);
      fin.rotation.z = Math.PI;
      fin.position.y = -0.8;
      fin.rotation.y = (i * Math.PI * 2) / 3;
      fin.position.x = Math.cos((i * Math.PI * 2) / 3) * 0.5;
      fin.position.z = Math.sin((i * Math.PI * 2) / 3) * 0.5;
      rocketGroup.add(fin);
    }

    const flameGeometry = new THREE.ConeGeometry(0.4, 1.5, 8);
    const flameMaterial = new THREE.MeshBasicMaterial({ color: 0xff6b35, transparent: true, opacity: 0.8 });
    const flame = new THREE.Mesh(flameGeometry, flameMaterial);
    flame.position.y = -1.5;
    flame.rotation.x = Math.PI;
    rocketGroup.add(flame);

    const flameGlowGeometry = new THREE.ConeGeometry(0.6, 2, 8);
    const flameGlowMaterial = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.4 });
    const flameGlow = new THREE.Mesh(flameGlowGeometry, flameGlowMaterial);
    flameGlow.position.y = -1.8;
    flameGlow.rotation.x = Math.PI;
    rocketGroup.add(flameGlow);

    rocketGroup.position.set(0, 8, 0);
    rocketGroup.rotation.x = Math.PI;
    scene.add(rocketGroup);
    rocketRef.current = rocketGroup;

    // Add user's face on top of rocket
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      '/profdadailepic.png', // Make sure to place this image in your public folder
      (texture) => {
        const faceGeometry = new THREE.CircleGeometry(3, 32); // Bigger face!
        const faceMaterial = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          side: THREE.DoubleSide,
          // Boost saturation and brightness
          color: 0xffffff, // White multiplier (neutral)
          emissive: 0xffffff, // Add emissive glow for brightness
          emissiveIntensity: 0.3, // Brightness boost
        });
        const face = new THREE.Mesh(faceGeometry, faceMaterial);
        face.position.y = 3.2; // Position on top of rocket nose (adjusted for bigger size)
        face.position.z = 0.5; // Slightly in front
        face.rotation.x = Math.PI; // Rotate 180 degrees to face upward!
        rocketGroup.add(face);
        
        // Add a subtle point light on the face for extra brightness
        const faceLight = new THREE.PointLight(0xffffff, 0.5, 5);
        faceLight.position.copy(face.position);
        faceLight.position.z += 2;
        rocketGroup.add(faceLight);
      },
      undefined,
      (error) => {
        console.log('Face image not loaded, continuing without it');
      }
    );

    // Create stars
    const stars = [];
    const starGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const starMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
    
    for (let i = 0; i < 200; i++) {
      const star = new THREE.Mesh(starGeometry, starMaterial.clone());
      star.position.x = (Math.random() - 0.5) * 40;
      star.position.y = (Math.random() - 0.5) * 40;
      star.position.z = (Math.random() - 0.5) * 40;
      star.userData.speed = Math.random() * 0.5 + 0.3;
      scene.add(star);
      stars.push(star);
    }

    // Animation with smooth easing
    let time = 0;
    let smoothScrollProgress = 0;
    
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.016;

      // Smooth out scroll progress with easing - use the ref value
      smoothScrollProgress += (scrollProgressRef.current - smoothScrollProgress) * 0.1;

      if (rocketRef.current) {
        const rocket = rocketRef.current;
        
        // Non-linear path using easing function
        const easeProgress = smoothScrollProgress < 0.5 
          ? 4 * smoothScrollProgress * smoothScrollProgress * smoothScrollProgress
          : 1 - Math.pow(-2 * smoothScrollProgress + 2, 3) / 2;
        
        // Y position (vertical movement)
        const startY = 8;
        const endY = -12;
        rocket.position.y = startY + (endY - startY) * easeProgress;
        
        // X position (side-to-side swooping motion)
        rocket.position.x = Math.sin(smoothScrollProgress * Math.PI * 2) * 3;
        
        // Z position (toward and away from camera)
        rocket.position.z = Math.cos(smoothScrollProgress * Math.PI * 3) * 2 - 1;
        
        // Smooth rotation on all axes
        rocket.rotation.x = Math.PI + smoothScrollProgress * 0.5 + Math.sin(smoothScrollProgress * Math.PI * 4) * 0.2;
        rocket.rotation.y = smoothScrollProgress * Math.PI * 4 + time * 0.5; // Spinning!
        rocket.rotation.z = Math.sin(smoothScrollProgress * Math.PI * 3) * 0.3;

        // Dynamic flame animation
        const flame = rocket.children[3];
        const flameGlow = rocket.children[4];
        if (flame && flameGlow) {
          const flameIntensity = 0.8 + Math.sin(time * 10) * 0.2;
          flame.scale.y = flameIntensity;
          flameGlow.scale.y = flameIntensity * 1.2;
          flame.material.opacity = 0.7 + Math.sin(time * 10) * 0.2;
        }
      }

      // Stars with constant movement (always animated, not scroll-dependent)
      stars.forEach((star, index) => {
        // Constant downward drift
        star.position.y -= star.userData.speed * 0.02;
        
        // Add some horizontal drift for variety
        star.position.x += Math.sin(time + index) * 0.005;
        
        // Reset position when out of bounds
        if (star.position.y < -20) {
          star.position.y = 20;
          star.position.x = (Math.random() - 0.5) * 40;
        }
        if (star.position.y > 20) star.position.y = -20;
        
        // Twinkling
        const twinkle = 0.5 + Math.sin(time * 3 + star.position.x * 10) * 0.5;
        star.material.opacity = twinkle;
      });

      // Camera follows rocket with smooth tracking
      camera.position.x = Math.sin(time * 0.3) * 0.3 + smoothScrollProgress * 0.5;
      camera.position.y = smoothScrollProgress * -2;
      camera.lookAt(
        rocketRef.current ? rocketRef.current.position.x * 0.3 : 0,
        rocketRef.current ? rocketRef.current.position.y * 0.5 : 0,
        0
      );
      
      // Dynamic lighting follows rocket
      if (rocketRef.current) {
        pointLight1.position.x = rocketRef.current.position.x;
        pointLight1.position.y = rocketRef.current.position.y - 2;
        pointLight1.position.z = rocketRef.current.position.z + 3;
      }
      pointLight1.intensity = 2 + smoothScrollProgress * 3 + Math.sin(time * 2) * 0.5;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    };
  }, []); // Empty dependency array - only run once!

  const features = [
    { icon: Zap, title: "Fast & Fun", description: "Built with React and Three.js for smooth 60fps animations and interactions!", metric: "60fps" },
    { icon: Shield, title: "Creative Code", description: "Mixing 3D graphics, smooth animations, and creative design patterns!", metric: "3D ✨" },
    { icon: Globe, title: "Responsive", description: "Works beautifully on any device - desktop, tablet, or mobile!", metric: "📱💻" },
    { icon: Code, title: "Open Source", description: "All code is visible and you can learn from it or build your own!", metric: "</>" },
  ];

  return (
    <div style={{
      position: 'relative',
      background: '#0a0a1a',
      color: 'white',
      minHeight: '400vh',
      width: '100%',
      margin: 0,
      padding: 0,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />

      {/* Scroll Progress */}
      <div style={{
        position: 'fixed',
        top: '50%',
        right: '2rem',
        transform: 'translateY(-50%)',
        zIndex: 50,
        display: windowWidth < 768 ? 'none' : 'block'
      }}>
        <div style={{ width: '2px', height: '200px', background: 'rgba(255, 255, 255, 0.1)', position: 'relative' }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${scrollProgress * 100}%`,
            background: 'linear-gradient(to bottom, #ff6b35, #00d9ff)',
            transition: 'height 0.1s'
          }}></div>
        </div>
        <div style={{ marginTop: '1rem', fontSize: '12px', color: '#666', textAlign: 'center' }}>
          {Math.round(scrollProgress * 100)}%
        </div>
      </div>

      {/* Navigation */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: 'rgba(10, 10, 26, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '1rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(135deg, #ff6b35, #ffd700, #00d9ff)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(255, 215, 0, 0.5)'
            }}>
              <Rocket size={24} />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>My Playground</span>
          </div>
          
          {/* Desktop Menu */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <a href="#features" style={{ color: 'white', textDecoration: 'none', display: windowWidth < 768 ? 'none' : 'block' }}>Cool Stuff 🎮</a>
            <a href="#about" style={{ color: 'white', textDecoration: 'none', display: windowWidth < 768 ? 'none' : 'block' }}>About Me 🤓</a>
            <button style={{
              padding: '0.5rem 1.5rem',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
              border: 'none',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              display: windowWidth < 768 ? 'none' : 'block'
            }}>
              High Five! ✋
            </button>
            
            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              style={{
                display: windowWidth < 768 ? 'flex' : 'none',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                padding: '0.5rem'
              }}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu Dropdown */}
        {menuOpen && (
          <div style={{
            background: 'rgba(10, 10, 26, 0.95)',
            borderTop: '1px solid rgba(255, 215, 0, 0.2)',
            padding: '1rem 1.5rem'
          }}>
            <a href="#features" onClick={() => setMenuOpen(false)} style={{ display: 'block', color: 'white', textDecoration: 'none', padding: '0.75rem 0' }}>Cool Stuff 🎮</a>
            <a href="#about" onClick={() => setMenuOpen(false)} style={{ display: 'block', color: 'white', textDecoration: 'none', padding: '0.75rem 0' }}>About Me 🤓</a>
            <button style={{
              width: '100%',
              marginTop: '0.5rem',
              padding: '0.75rem',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
              border: 'none',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer'
            }}>
              High Five! ✋
            </button>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        paddingTop: '5rem'
      }}>
        <div style={{ maxWidth: '1152px', textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            borderRadius: '9999px',
            background: 'rgba(255, 215, 0, 0.2)',
            border: '1px solid rgba(255, 215, 0, 0.3)',
            marginBottom: '2rem'
          }}>
            <Rocket size={16} color="#ffd700" />
            <span style={{ fontSize: '0.875rem', color: '#ffd700', fontFamily: 'monospace' }}>Scroll to see the magic! ✨</span>
          </div>
          
          <h1 style={{
            fontSize: 'clamp(3rem, 10vw, 6rem)',
            fontWeight: '900',
            lineHeight: '1.1',
            marginBottom: '1.5rem'
          }}>
            Welcome to
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #ff6b35, #ffd700, #00d9ff, #ff69b4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 40px rgba(255, 215, 0, 0.5)'
            }}>
              My Playground
            </span>
          </h1>
          
          <p style={{
            fontSize: 'clamp(1.125rem, 3vw, 1.5rem)',
            color: '#9ca3af',
            marginBottom: '3rem',
            maxWidth: '768px',
            margin: '0 auto 3rem'
          }}>
            Where creativity meets code! Watch the rocket fly, stars twinkle, and have some fun! 🎮🚀✨
          </p>
          
          <div style={{ 
            display: 'flex', 
            flexDirection: windowWidth < 640 ? 'column' : 'row',
            gap: '1rem', 
            justifyContent: 'center', 
            marginBottom: '5rem', 
            width: '100%',
            maxWidth: windowWidth < 640 ? '300px' : '100%',
            margin: '0 auto 5rem'
          }}>
            <button style={{
              padding: '1rem 2rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #ff6b35, #ffd700, #00d9ff)',
              border: 'none',
              color: 'white',
              fontWeight: '600',
              fontSize: '1.125rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: '0 10px 40px rgba(255, 215, 0, 0.4)',
              width: windowWidth < 640 ? '100%' : 'auto'
            }}>
              Explore My World! 🌟
              <ArrowRight size={20} />
            </button>
            <button style={{
              padding: '1rem 2rem',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 215, 0, 0.3)',
              color: 'white',
              fontWeight: '600',
              fontSize: '1.125rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              width: windowWidth < 640 ? '100%' : 'auto'
            }}>
              <Play size={20} />
              See It In Action
            </button>
          </div>

          {/* Stats */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: windowWidth < 768 ? '1fr' : 'repeat(3, 1fr)', 
            gap: '2rem', 
            maxWidth: '768px', 
            margin: '0 auto' 
          }}>
            {[
              { icon: Star, value: "∞", label: "Fun Times" },
              { icon: Rocket, value: "100%", label: "Awesome" },
              { icon: TrendingUp, value: "🚀", label: "To The Moon!" }
            ].map((stat, i) => (
              <div key={i} style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 215, 0, 0.2)',
                borderRadius: '16px',
                padding: '1.5rem'
              }}>
                <stat.icon style={{ width: '32px', height: '32px', color: '#ffd700', margin: '0 auto 0.75rem', display: 'block' }} />
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffd700', marginBottom: '0.5rem' }}>{stat.value}</div>
                <div style={{ color: '#9ca3af', fontSize: '0.875rem' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spacer */}
      <div style={{ height: '100vh', position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '1.5rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👀</div>
          <h2 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 'bold', marginBottom: '1.5rem' }}>
            That's Me <span style={{
              background: 'linear-gradient(135deg, #ff6b35, #ffd700, #00d9ff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>Flying Through Space!</span>
          </h2>
          <p style={{ fontSize: '1.25rem', color: '#9ca3af', maxWidth: '640px', margin: '0 auto' }}>
            Keep scrolling to see my face zoom through the cosmos on this awesome rocket! 🌌
          </p>
        </div>
      </div>

      {/* Features */}
      <section id="features" style={{ position: 'relative', zIndex: 10, padding: '8rem 1.5rem' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚡</div>
            <h2 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: '900', marginBottom: '1.5rem' }}>
              What Makes This <span style={{ color: '#ffd700' }}>Awesome?</span>
            </h2>
            <p style={{ fontSize: '1.25rem', color: '#9ca3af', maxWidth: '640px', margin: '0 auto' }}>
              Some nerdy stats about this playground of mine! 🤓✨
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {features.map((feature, idx) => (
              <div key={idx} style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 215, 0, 0.2)',
                borderRadius: '24px',
                padding: '2rem',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}>
                <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, #ff6b35, #ffd700, #00d9ff)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <feature.icon size={32} />
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffd700' }}>{feature.metric}</div>
                </div>
                
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.75rem' }}>{feature.title}</h3>
                <p style={{ color: '#9ca3af', fontSize: '1.125rem' }}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ position: 'relative', zIndex: 10, padding: '8rem 1.5rem' }}>
        <div style={{
          maxWidth: '1024px',
          margin: '0 auto',
          textAlign: 'center',
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(20px)',
          border: '2px solid rgba(255, 215, 0, 0.3)',
          borderRadius: '24px',
          padding: '4rem'
        }}>
          <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🎉</div>
          <h2 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: '900', marginBottom: '1.5rem' }}>
            You Made It to <span style={{
              background: 'linear-gradient(135deg, #ff6b35, #ffd700, #00d9ff, #ff69b4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>The Bottom!</span>
          </h2>
          <p style={{ fontSize: '1.25rem', color: '#9ca3af', marginBottom: '3rem', maxWidth: '640px', margin: '0 auto 3rem' }}>
            Hope you enjoyed the ride! This is just me playing around with code and having fun. 
            Want to build something cool together? 🤝
          </p>
          
          <button style={{
            padding: '1.5rem 3rem',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #ff6b35, #ffd700, #00d9ff)',
            border: 'none',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '1.25rem',
            cursor: 'pointer',
            boxShadow: '0 20px 60px rgba(255, 215, 0, 0.5)'
          }}>
            Let's Connect! 🚀
          </button>
          
          <p style={{ marginTop: '2rem', fontSize: '0.875rem', color: '#666' }}>
            Or just scroll back up and watch the rocket fly again 😄
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        position: 'relative',
        zIndex: 10,
        borderTop: '1px solid rgba(255, 215, 0, 0.2)',
        padding: '3rem 1.5rem',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <Rocket size={32} color="#ffd700" />
          <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>My Playground</span>
        </div>
        <p style={{ color: '#666', marginBottom: '2rem' }}>Where code meets creativity ✨</p>
        <p style={{ color: '#444', fontSize: '0.875rem' }}>© 2026 My Playground. Made with ❤️ and lots of ☕</p>
      </footer>
    </div>
  );
}