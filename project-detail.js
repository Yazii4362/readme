// Project Detail Page JavaScript
// Reusable script for all project detail pages

// Mobile Menu Toggle
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('active');
  document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
});

document.querySelectorAll('.mobile-nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('active');
    document.body.style.overflow = '';
  });
});

// Smooth Scroll for TOC links
const tocLinks = document.querySelectorAll('.toc-link');
const folderContent = document.getElementById('folderContent');

tocLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const targetId = link.getAttribute('href').substring(1);
    const targetSection = document.getElementById(targetId);
    
    if (targetSection) {
      const navHeight = 100; // Account for fixed nav
      const targetPosition = targetSection.offsetTop - navHeight;
      
      folderContent.scrollTo({
        top: targetPosition,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }
  });
});

// Active Section Detection with IntersectionObserver
const sections = document.querySelectorAll('.detail-section, .project-header');

const observerOptions = {
  root: folderContent,
  rootMargin: '-20% 0px -70% 0px',
  threshold: 0
};

const observerCallback = (entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const sectionId = entry.target.id;
      
      // Update active TOC link
      tocLinks.forEach(link => {
        if (link.dataset.section === sectionId) {
          tocLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }
  });
};

const observer = new IntersectionObserver(observerCallback, observerOptions);
sections.forEach(section => observer.observe(section));

// Entrance Animation (if GSAP is loaded)
if (typeof gsap !== 'undefined') {
  gsap.from('.folder-tab', {
    y: -20,
    opacity: 0,
    duration: 0.4,
    ease: 'power2.out'
  });

  gsap.from('.folder-content', {
    y: 20,
    opacity: 0,
    duration: 0.5,
    delay: 0.1,
    ease: 'power2.out'
  });

  gsap.from('.detail-title', {
    y: 20,
    opacity: 0,
    duration: 0.4,
    delay: 0.2,
    ease: 'power2.out'
  });

  gsap.from('.project-hero', {
    y: 12,
    opacity: 0,
    duration: 0.5,
    delay: 0.35,
    ease: 'power2.out'
  });

  gsap.from('.detail-section', {
    y: 30,
    opacity: 0,
    duration: 0.4,
    stagger: 0.1,
    delay: 0.5,
    ease: 'power2.out'
  });
}
