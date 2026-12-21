$(document).ready(function() {
    const $themeToggle = $('[data-theme-toggle]');

    function updateThemeButton() {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        $themeToggle.attr('aria-pressed', String(dark))
            .attr('aria-label', dark ? 'Светлая тема' : 'Тёмная тема')
            .text(dark ? '☀' : '☾');
    }

    $themeToggle.on('click', function() {
        const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        try {
            localStorage.setItem('portfolio-theme', theme);
        } catch (error) {
            // Переключение работает и при недоступном хранилище.
        }
        updateThemeButton();
    });
    updateThemeButton();

    const $portfolioContainer = $('#portfolio-container');

    if ($portfolioContainer.length > 0) {
        $.getJSON('data/portfolio.json')
            .done(function(data) {
                $.each(data, function(index, project) {
                    const cardHTML = `
                        <article class="card">
                            <img class="card__image" src="${project.image}" alt="${project.title}">
                            <div>
                                <h3 class="card__title">${project.title}</h3>
                                <p class="section__text">${project.description}</p>
                                <a href="${project.link}" target="_blank" class="card__link">GitHub репозиторий →</a>
                            </div>
                        </article>
                    `;
                    $(cardHTML).hide().appendTo($portfolioContainer).delay(200 * index).fadeIn(500, updateNavigation);
                });
            })
            .fail(function(jqxhr, textStatus, error) {
                console.error("Ошибка загрузки JSON:", textStatus, error);
                $portfolioContainer.html('<p class="section__text portfolio__error">Ошибка загрузки работ! Пожалуйста, запустите проект через Live Server в VS Code, иначе браузер блокирует загрузку файлов.</p>');
                updateNavigation();
            });
    }

    const $window = $(window);
    const $header = $('[data-header]');
    const $hamburger = $('#hamburger-btn');
    const $mainNav = $('#main-nav');
    const $navLinks = $mainNav.find('[data-nav-link]');
    const mobileMenu = window.matchMedia('(max-width: 767px)');
    const $scrollTopBtn = $('#scrollTopBtn');
    let scrollButtonVisible = false;

    $hamburger.on('click', function() {
        const isOpen = $hamburger.attr('aria-expanded') === 'true';
        $mainNav.stop(true, true).slideToggle(300);
        $hamburger.attr('aria-expanded', String(!isOpen));
    });

    function closeMenu() {
        if (mobileMenu.matches) {
            $mainNav.stop(true, true).slideUp(300);
            $hamburger.attr('aria-expanded', 'false');
        }
    }

    mobileMenu.addEventListener('change', function() {
        $mainNav.stop(true, true).css('display', '');
        $hamburger.attr('aria-expanded', 'false');
        updateNavigation();
    });

    $navLinks.on('click', function(e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
            return;
        }

        e.preventDefault();
        closeMenu();
        const $section = $(this.hash);
        const target = $section.offset().top - $header.outerHeight() - 20;

        if (window.location.hash !== this.hash) {
            window.history.pushState(null, '', this.hash);
        }

        $('html, body').stop(true).animate({ scrollTop: target }, 600);
    });

    function updateNavigation() {
        const scrollTop = $window.scrollTop();
        const headerOffset = $header.outerHeight() + 25;
        let $activeLink = $();

        $navLinks.each(function() {
            if ($(this.hash).offset().top <= scrollTop + headerOffset) {
                $activeLink = $(this);
            }
        });

        if (scrollTop > 0 && scrollTop + $window.height() >= $(document).height() - 2) {
            $activeLink = $navLinks.last();
        }

        $navLinks.not($activeLink).removeAttr('aria-current');
        $activeLink.attr('aria-current', 'location');

        const shouldShowButton = scrollTop > 300;
        if (shouldShowButton !== scrollButtonVisible) {
            scrollButtonVisible = shouldShowButton;
            $scrollTopBtn.stop(true, true).fadeToggle(300);
        }
    }

    $window.on('scroll resize load', updateNavigation);
    updateNavigation();

    $scrollTopBtn.on('click', function() {
        closeMenu();
        if (window.location.hash) {
            window.history.pushState(null, '', window.location.pathname + window.location.search);
        }
        $('html, body').stop(true).animate({ scrollTop: 0 }, 600);
    });

    const $carousel = $('[data-carousel]');
    const $skillsTrack = $('#skills-track');
    const $pauseCarousel = $('#skills-pause');
    let carouselPaused = false;

    function moveSkills(direction) {
        if ($skillsTrack.is(':animated')) {
            return;
        }

        const $firstCard = $skillsTrack.children().first();
        const step = $firstCard.outerWidth() + parseFloat($skillsTrack.css('column-gap'));

        if (direction === 'next') {
            $skillsTrack.animate({ scrollLeft: step }, 400, function() {
                $firstCard.appendTo($skillsTrack);
                $skillsTrack.scrollLeft(0);
            });
        } else {
            $skillsTrack.children().last().prependTo($skillsTrack);
            $skillsTrack.scrollLeft(step).animate({ scrollLeft: 0 }, 400);
        }
    }

    $('#skills-next').on('click', function() {
        moveSkills('next');
    });

    $('#skills-prev').on('click', function() {
        moveSkills('prev');
    });

    $pauseCarousel.on('click', function() {
        carouselPaused = !carouselPaused;
        $pauseCarousel.text(carouselPaused ? 'Продолжить' : 'Пауза');
    });

    $window.on('resize', function() {
        $skillsTrack.stop(true, true).scrollLeft(0);
    });

    setInterval(function() {
        if (!carouselPaused && !$carousel[0].matches(':hover') && !$carousel[0].contains(document.activeElement)) {
            moveSkills('next');
        }
    }, 5000);

    const $modal = $('#contactModal');
    const $openBtn = $('#openModalBtn');
    const $closeBtn = $modal.find('[data-modal-close]');
    const $form = $('#feedbackForm');
    const $fields = $form.find('input, textarea');
    const $submitBtn = $form.find('[type="submit"]');
    const $formResponse = $('#formResponse');

    $openBtn.on('click', function() {
        $modal.stop(true, true);
        if (!$submitBtn.prop('disabled')) {
            $formResponse.stop(true, true).hide();
            $fields.removeAttr('aria-invalid');
        }
        $('body').addClass('page--modal-open');
        $modal.fadeIn(300, function() {
            $fields.first().trigger('focus');
        });
    });

    function closeModal() {
        $modal.stop(true, true).fadeOut(300, function() {
            $('body').removeClass('page--modal-open');
            $openBtn.trigger('focus');
        });
    }

    $closeBtn.on('click', closeModal);
    $modal.on('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });

    $(document).on('keydown', function(e) {
        if (!$modal.is(':visible')) {
            if (e.key === 'Escape' && $hamburger.attr('aria-expanded') === 'true') {
                closeMenu();
                $hamburger.trigger('focus');
            }
            return;
        }

        if (e.key === 'Escape') {
            closeModal();
        } else if (e.key === 'Tab') {
            const $focusable = $modal.find('button, input, textarea').filter(':enabled');
            const first = $focusable.first()[0];
            const last = $focusable.last()[0];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    function showFormResponse(message, status) {
        $formResponse.stop(true, true).attr('data-status', status).text(message).fadeIn(200);
    }

    $fields.on('input', function() {
        $(this).removeAttr('aria-invalid');
        $formResponse.stop(true, true).hide();
    });

    $form.on('submit', function(e) {
        e.preventDefault();
        if ($submitBtn.prop('disabled')) {
            return;
        }

        $formResponse.stop(true, true).hide();
        $fields.removeAttr('aria-invalid');
        $fields.each(function() {
            this.value = this.value.trim();
        });

        const invalidField = $fields.filter(function() {
            return !this.validity.valid;
        }).first();

        if (invalidField.length) {
            const field = invalidField[0];
            const message = field.validity.valueMissing
                ? 'Пожалуйста, заполните поле «' + invalidField.attr('aria-label') + '».'
                : 'Пожалуйста, введите корректный Email.';
            invalidField.attr('aria-invalid', 'true').trigger('focus');
            showFormResponse(message, 'error');
            return;
        }

        $fields.prop('readOnly', true);
        $submitBtn.prop('disabled', true).text('Отправка...');

        // Тестовый POST имитирует отправку без передачи личных данных сервису.
        $.ajax({
            url: 'https://jsonplaceholder.typicode.com/posts',
            method: 'POST',
            data: { name: 'Demo', email: 'demo@example.com', message: 'Test feedback' },
            timeout: 10000
        })
            .done(function() {
                $form[0].reset();
                showFormResponse('Демонстрационная отправка выполнена успешно!', 'success');
            })
            .fail(function() {
                showFormResponse('Не удалось отправить форму. Попробуйте ещё раз.', 'error');
            })
            .always(function() {
                $fields.prop('readOnly', false);
                $submitBtn.prop('disabled', false).text('Отправить форму');
            });
    });
});
