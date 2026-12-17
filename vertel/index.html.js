
    try {
      var rawTheme = localStorage.getItem('vertel:theme');
      var savedTheme = rawTheme;
      try { savedTheme = JSON.parse(rawTheme); } catch (e) {}
      if (savedTheme === 'light' || savedTheme === 'dark') document.documentElement.dataset.theme = savedTheme;
    } catch (e) {}
  