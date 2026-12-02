(() => {
  // GSAP 초기화 대기
  if (typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  const page = document.documentElement.dataset.page;

  // 공통: 탭 호버 애니메이션
  const tabs = document.querySelectorAll('.folder-tab');
  tabs.forEach(tab => {
    const tabSpan = tab.querySelector('span');
    
    tab.addEventListener('mouseenter', () => {
      if (tab.getAttribute('aria-current') !== 'page') {
        gsap.to(tab, {
          width: '36px',
          duration: 0.3,
          ease: 'power2.out'
        });
        gsap.to(tabSpan, {
          scale: 1.05,
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    });

    tab.addEventListener('mouseleave', () => {
      if (tab.getAttribute('aria-current') !== 'page') {
        gsap.to(tab, {
          width: '32px',
          duration: 0.3,
          ease: 'power2.out'
        });
        gsap.to(tabSpan, {
          scale: 1,
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    });
  });

  // MAIN 페이지 애니메이션
  if (page === 'main') {
    const hero = document.querySelector('.main-hero');
    if (!hero) return;

    // 라벨 페이드인
    const label = hero.querySelector('.section-label');
    if (label) {
      gsap.from(label, {
        opacity: 0,
        y: -20,
        duration: 0.8,
        delay: 0.2,
        ease: 'power3.out'
      });
    }

    // 타이틀 라인별 순차 애니메이션
    const titleLines = hero.querySelectorAll('.title-line');
    titleLines.forEach((line, index) => {
      gsap.from(line, {
        opacity: 0,
        y: 30,
        duration: 0.9,
        delay: 0.4 + (index * 0.1),
        ease: 'power3.out'
      });
    });

    // 디자이너 이름 애니메이션
    const designerName = hero.querySelector('.designer-name');
    if (designerName) {
      gsap.from(designerName, {
        opacity: 0,
        x: -40,
        duration: 1,
        delay: 1,
        ease: 'power3.out'
      });
    }

    // 링크 애니메이션
    const textLink = hero.querySelector('.text-link');
    if (textLink) {
      gsap.from(textLink, {
        opacity: 0,
        y: 20,
        duration: 0.8,
        delay: 1.1,
        ease: 'power3.out'
      });

      // 링크 호버
      textLink.addEventListener('mouseenter', () => {
        gsap.to(textLink, {
          x: 8,
          duration: 0.4,
          ease: 'power2.out'
        });
      });

      textLink.addEventListener('mouseleave', () => {
        gsap.to(textLink, {
          x: 0,
          duration: 0.4,
          ease: 'power2.out'
        });
      });
    }

    // Featured 프로젝트 애니메이션
    const featuredProject = hero.querySelector('.featured-project');
    if (featuredProject) {
      gsap.from(featuredProject, {
        opacity: 0,
        y: 60,
        duration: 1.2,
        delay: 0.6,
        ease: 'power3.out'
      });

      // 프로젝트 카드 호버 애니메이션
      const projectLink = featuredProject.querySelector('.project-preview');
      const projectImg = featuredProject.querySelector('.project-preview-img');
      const projectTitle = featuredProject.querySelector('.project-preview-title');

      if (projectLink && projectImg) {
        projectLink.addEventListener('mouseenter', () => {
          gsap.to(featuredProject, {
            y: -8,
            duration: 0.5,
            ease: 'power2.out'
          });
        });

        projectLink.addEventListener('mouseleave', () => {
          gsap.to(featuredProject, {
            y: 0,
            duration: 0.5,
            ease: 'power2.out'
          });
        });
      }
    }
  }

  // WORKS 페이지 애니메이션
  if (page === 'works') {
    const projects = document.querySelectorAll('.project');
    
    // 프로젝트 카드 순차 등장 애니메이션
    projects.forEach((project, index) => {
      gsap.from(project, {
        opacity: 0,
        y: 40,
        duration: 0.6,
        delay: index * 0.1,
        ease: 'power3.out',
        clearProps: 'all'
      });
    });

    // 프로젝트 카드 호버 애니메이션
    projects.forEach(project => {
      const link = project.querySelector('.project-link');
      const cover = project.querySelector('.project-cover');
      const name = project.querySelector('.project-name');
      const number = project.querySelector('.project-number');

      if (!link || !cover) return;

      let hoverTl = null;

      link.addEventListener('mouseenter', () => {
        if (hoverTl) hoverTl.kill();
        
        hoverTl = gsap.timeline();
        
        // 커버 이미지 확대 및 살짝 회전
        hoverTl.to(cover, {
          scale: 1.05,
          rotation: 0.5,
          duration: 0.5,
          ease: 'power2.out'
        }, 0);

        // 프로젝트 이름 강조
        hoverTl.to(name, {
          y: -3,
          duration: 0.3,
          ease: 'power2.out'
        }, 0);

        // 번호 살짝 이동
        hoverTl.to(number, {
          x: 3,
          duration: 0.3,
          ease: 'power2.out'
        }, 0);

        // 전체 카드 살짝 들어올리기
        hoverTl.to(project, {
          y: -5,
          duration: 0.4,
          ease: 'power2.out'
        }, 0);
      });

      link.addEventListener('mouseleave', () => {
        if (hoverTl) hoverTl.kill();
        
        hoverTl = gsap.timeline();
        
        hoverTl.to([cover, name, number, project], {
          scale: 1,
          rotation: 0,
          x: 0,
          y: 0,
          duration: 0.4,
          ease: 'power2.out'
        });
      });

      // 클릭 애니메이션
      link.addEventListener('click', (e) => {
        gsap.to(project, {
          scale: 0.98,
          duration: 0.1,
          yoyo: true,
          repeat: 1,
          ease: 'power2.inOut'
        });
      });
    });

    // View 전환 버튼 애니메이션
    const viewButtons = document.querySelectorAll('[data-project-view]');
    viewButtons.forEach(button => {
      button.addEventListener('click', () => {
        gsap.from('.project', {
          opacity: 0,
          y: 20,
          duration: 0.4,
          stagger: 0.05,
          ease: 'power2.out'
        });
      });
    });
  }

  // ABOUT/CONTACT 페이지 - 기본 페이드인
  if (page === 'about' || page === 'contact') {
    if (page === 'contact') {
      // CONTACT 페이지 카드 애니메이션
      const contactCard = document.querySelector('.contact-card');
      if (contactCard) {
        gsap.to(contactCard, {
          opacity: 1,
          y: 0,
          duration: 1,
          delay: 0.3,
          ease: 'power3.out'
        });

        // 제목 애니메이션
        const title = contactCard.querySelector('.contact-title');
        if (title) {
          gsap.from(title, {
            opacity: 0,
            y: 20,
            duration: 0.8,
            delay: 0.6,
            ease: 'power3.out'
          });
        }

        // 링크 순차 애니메이션
        const links = contactCard.querySelectorAll('.contact-links li');
        links.forEach((link, index) => {
          gsap.from(link, {
            opacity: 0,
            x: -20,
            duration: 0.7,
            delay: 0.8 + (index * 0.15),
            ease: 'power3.out'
          });
        });
      }
    } else {
      // ABOUT 페이지
      const content = document.querySelector('.folder-scroll');
      if (content) {
        gsap.from(content.children, {
          opacity: 0,
          y: 20,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power3.out'
        });
      }
    }
  }

  // PEER REVIEW 페이지 애니메이션
  if (page === 'peerreview') {
    const reviewItems = document.querySelectorAll('.review-item');
    
    // 리뷰 아이템 순차 등장
    reviewItems.forEach((item, index) => {
      gsap.from(item, {
        opacity: 0,
        x: -40,
        duration: 0.7,
        delay: index * 0.15,
        ease: 'power3.out',
        clearProps: 'all'
      });
    });

    // 리뷰 아이템 호버 애니메이션 강화
    reviewItems.forEach(item => {
      const quote = item.querySelector('.review-quote');
      
      item.addEventListener('mouseenter', () => {
        gsap.to(quote, {
          x: 4,
          duration: 0.3,
          ease: 'power2.out'
        });
      });

      item.addEventListener('mouseleave', () => {
        gsap.to(quote, {
          x: 0,
          duration: 0.3,
          ease: 'power2.out'
        });
      });
    });
  }

  // 스크롤 시 요소 페이드인 (모든 페이지 공통)
  const scrollElements = document.querySelectorAll('.folder-scroll > *');
  scrollElements.forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      onEnter: () => {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out'
        });
      },
      once: true
    });
  });
})();
