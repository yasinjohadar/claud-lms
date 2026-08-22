/**
 * بحث الهيدر عن الطلاب — يبحث بالاسم/البريد/رقم الهاتف عبر [data-hr-search-url]
 * ويفتح صفحة تفاصيل الطالب عند الضغط على نتيجة.
 */
(function () {
    'use strict';

    var MIN_LENGTH = 2;
    var DEBOUNCE_MS = 300;

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function initSearchBox(container) {
        var input = container.querySelector('.hr-search__input');
        var panel = container.querySelector('.hr-search__panel');
        var url = container.getAttribute('data-hr-search-url');

        if (!input || !panel || !url) {
            return;
        }

        var debounceTimer = null;
        var activeController = null;
        var activeIndex = -1;
        var items = [];

        function closePanel() {
            panel.hidden = true;
            panel.innerHTML = '';
            input.setAttribute('aria-expanded', 'false');
            input.removeAttribute('aria-activedescendant');
            items = [];
            activeIndex = -1;
        }

        function openPanel() {
            panel.hidden = false;
            input.setAttribute('aria-expanded', 'true');
        }

        function setActive(index) {
            items.forEach(function (el) { el.classList.remove('is-active'); });
            activeIndex = index;
            if (index >= 0 && items[index]) {
                items[index].classList.add('is-active');
                items[index].scrollIntoView({ block: 'nearest' });
                input.setAttribute('aria-activedescendant', items[index].id);
            } else {
                input.removeAttribute('aria-activedescendant');
            }
        }

        function goToResult(result) {
            window.location.href = result.url;
        }

        function renderLoading() {
            panel.innerHTML = '<div class="hr-search__loading"><span></span><span></span><span></span></div>';
            openPanel();
        }

        function renderNote(message, isError) {
            panel.innerHTML = '<p class="hr-search__note' + (isError ? ' hr-search__note--error' : '') + '">' + escapeHtml(message) + '</p>';
            openPanel();
        }

        function renderResults(results) {
            if (!results.length) {
                renderNote('لا توجد نتائج مطابقة');
                return;
            }

            panel.innerHTML = results.map(function (result, index) {
                var metaParts = [result.email, result.phone].filter(Boolean);
                var avatar = result.photo_url
                    ? '<img class="hr-search__avatar" src="' + escapeHtml(result.photo_url) + '" alt="">'
                    : '<span class="hr-search__avatar hr-search__avatar--letter">' + escapeHtml((result.name || '?').trim().charAt(0)) + '</span>';

                return '<button type="button" class="hr-search__item" id="hr-search-item-' + index + '" role="option" data-index="' + index + '">'
                    + avatar
                    + '<span class="hr-search__body">'
                    + '<span class="hr-search__title">' + escapeHtml(result.name) + '</span>'
                    + (metaParts.length ? '<span class="hr-search__meta">' + escapeHtml(metaParts.join(' · ')) + '</span>' : '')
                    + '</span>'
                    + '</button>';
            }).join('');

            items = Array.prototype.slice.call(panel.querySelectorAll('.hr-search__item'));
            items.forEach(function (el, index) {
                el.addEventListener('click', function () {
                    goToResult(results[index]);
                });
            });
            activeIndex = -1;
            openPanel();

            container._hrSearchResults = results;
        }

        function runSearch(term) {
            if (activeController) {
                activeController.abort();
            }
            activeController = new AbortController();

            renderLoading();

            fetch(url + '?q=' + encodeURIComponent(term), {
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                signal: activeController.signal,
            })
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error('bad-response');
                    }
                    return response.json();
                })
                .then(function (results) {
                    renderResults(Array.isArray(results) ? results : []);
                })
                .catch(function (error) {
                    if (error && error.name === 'AbortError') {
                        return;
                    }
                    renderNote('تعذّر تحميل النتائج، حاول مرة أخرى', true);
                });
        }

        input.addEventListener('input', function () {
            var term = input.value.trim();

            clearTimeout(debounceTimer);

            if (term.length < MIN_LENGTH) {
                closePanel();
                return;
            }

            debounceTimer = setTimeout(function () {
                runSearch(term);
            }, DEBOUNCE_MS);
        });

        input.addEventListener('focus', function () {
            if (input.value.trim().length >= MIN_LENGTH && container._hrSearchResults) {
                renderResults(container._hrSearchResults);
            }
        });

        input.addEventListener('keydown', function (event) {
            if (panel.hidden || !items.length) {
                return;
            }

            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActive(activeIndex + 1 >= items.length ? 0 : activeIndex + 1);
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActive(activeIndex - 1 < 0 ? items.length - 1 : activeIndex - 1);
            } else if (event.key === 'Enter') {
                var index = activeIndex >= 0 ? activeIndex : 0;
                if (container._hrSearchResults && container._hrSearchResults[index]) {
                    event.preventDefault();
                    goToResult(container._hrSearchResults[index]);
                }
            } else if (event.key === 'Escape') {
                closePanel();
                input.blur();
            }
        });

        document.addEventListener('click', function (event) {
            if (!container.contains(event.target)) {
                closePanel();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('[data-hr-search]').forEach(initSearchBox);
    });
})();
