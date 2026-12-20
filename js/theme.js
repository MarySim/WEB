// Применяем сохранённую тему до загрузки стилей.
try {
    if (localStorage.getItem('portfolio-theme') === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
} catch (error) {
    // При недоступном хранилище используется светлая тема.
}
