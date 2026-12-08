(function () {
  'use strict';

  var TO = 'info@africanintelclub.org';
  var FORM_ID = 'fluentform_3';

  function fields(form) {
    var els = form.querySelectorAll('input[name], textarea[name], select[name]');
    var out = [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button') continue;
      var label = null;
      if (el.id) {
        var lab = document.querySelector('label[for="' + el.id.replace(/"/g, '') + '"]');
        if (lab) label = lab.textContent.replace(/\s+/g, ' ').trim();
      }
      out.push({
        el: el,
        name: el.name,
        label: label || el.name.replace(/[\[\]]/g, ' ').replace(/_/g, ' ').trim(),
        value: (el.value || '').trim()
      });
    }
    return out;
  }

  function statusEl(form) {
    var box = document.getElementById('fluentform_3_errors');
    if (!box) {
      box = document.createElement('div');
      box.id = 'fluentform_3_errors';
      box.className = 'ff-errors-in-stack';
      form.parentNode.insertBefore(box, form.nextSibling);
    }
    var st = document.getElementById('static-form-status');
    if (!st) {
      st = document.createElement('div');
      st.id = 'static-form-status';
      st.style.cssText = 'margin-top:12px;padding:12px 16px;border-radius:6px;font-size:15px;line-height:1.5;';
      box.appendChild(st);
    }
    return st;
  }

  function show(form, html, isError) {
    var st = statusEl(form);
    st.style.background = isError ? '#fdecea' : '#e8f5ec';
    st.style.color = isError ? '#b3261e' : '#1b5e20';
    st.style.border = '1px solid ' + (isError ? '#f2b8b5' : '#a5d6a7');
    st.innerHTML = html;
    return st;
  }

  function handle(form) {
    var items = fields(form);
    var get = function (name) {
      for (var i = 0; i < items.length; i++) if (items[i].name === name) return items[i];
      return null;
    };

    var email = get('email');
    var message = get('message');

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) {
      show(form, 'Please enter a valid email address so we can reply.', true);
      email.el.focus();
      return;
    }
    if (message && !message.value.trim()) {
      show(form, 'Please write your message before sending.', true);
      message.el.focus();
      return;
    }

    var subject = (get('subject') && get('subject').value) || '';
    if (!subject) subject = 'Contact form submission';

    var lines = [];
    var body = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.name === 'subject' || !it.value) continue;
      lines.push(it.label + ': ' + it.value);
      body.push(it.label + ': ' + it.value);
    }
    body.push('');
    body.push('---');
    body.push('Sent from ' + location.href);

    window.__staticForm = { to: TO, subject: subject, body: body.join('\n') };

    var href = 'mailto:' + TO +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body.join('\n'));

    var st = show(
      form,
      'Opening your email app&hellip; If nothing happens, email us directly at ' +
      '<a href="' + href.replace(/"/g, '&quot;') + '" style="color:inherit;font-weight:600;">' + TO + '</a>',
      false
    );

    try {
      window.location.href = href;
    } catch (e) {
      st = show(form, 'Email us at <a href="mailto:' + TO + '" style="color:inherit;font-weight:600;">' + TO + '</a>', true);
    }
  }

  window.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== FORM_ID) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    handle(form);
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById(FORM_ID);
    if (form) form.classList.remove('ff-form-loading');
  });

  window.__staticFormReady = true;
})();
