/*
 * PaperAtmosphere — original, dependency-free canvas texture for local cards.
 * It draws a deterministic paper wash and fine fibres; no external asset or
 * upstream runtime is required.
 */
(function (global) {
  'use strict';

  function numberSeed(value) {
    var text = String(value == null ? 1 : value);
    var hash = 2166136261;
    for (var i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function randomFrom(seed) {
    var state = seed >>> 0;
    return function () {
      state += 0x6D2B79F5;
      var mixed = state;
      mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rgb(value, fallback) {
    return Array.isArray(value) && value.length === 3 ? value : fallback;
  }

  function color(value, alpha) {
    return 'rgba(' + value[0] + ',' + value[1] + ',' + value[2] + ',' + alpha + ')';
  }

  function paint(canvas, options) {
    if (!canvas || !canvas.getContext) return;
    var settings = options || {};
    var width = Math.max(1, Math.round(canvas.clientWidth || canvas.width || 1080));
    var height = Math.max(1, Math.round(canvas.clientHeight || canvas.height || 1440));
    var scale = Math.min(global.devicePixelRatio || 1, 2);
    var context = canvas.getContext('2d');
    var paper = rgb(settings.paper, [243, 240, 232]);
    var ink = rgb(settings.ink, [10, 31, 61]);
    var accent = rgb(settings.accent, [49, 93, 147]);
    var strength = typeof settings.strength === 'number' ? settings.strength : 0.18;
    var random = randomFrom(numberSeed(settings.seed || width + 'x' + height));

    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);

    var wash = context.createRadialGradient(width * 0.72, height * 0.18, 0, width * 0.58, height * 0.38, Math.max(width, height));
    wash.addColorStop(0, color(accent, strength * 0.20));
    wash.addColorStop(0.42, color(ink, strength * 0.07));
    wash.addColorStop(1, color(paper, 0));
    context.fillStyle = wash;
    context.fillRect(0, 0, width, height);

    context.lineCap = 'round';
    for (var line = 0; line < 92; line += 1) {
      var x = random() * width;
      var y = random() * height;
      var length = 14 + random() * 64;
      var rise = (random() - 0.5) * 20;
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(x + length * 0.52, y + rise, x + length, y + rise * 0.34);
      context.strokeStyle = color(ink, 0.012 + random() * strength * 0.055);
      context.lineWidth = 0.35 + random() * 0.75;
      context.stroke();
    }

    for (var dot = 0; dot < 260; dot += 1) {
      context.fillStyle = color(ink, 0.008 + random() * strength * 0.035);
      context.fillRect(random() * width, random() * height, 0.5 + random() * 1.2, 0.5 + random() * 1.2);
    }
  }

  global.PaperAtmosphere = { paint: paint };
})(window);
