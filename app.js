(function () {
  'use strict';

  // Category definitions: maps each category to its input IDs and subtotal element
  var categories = {
    venue: {
      inputs: ['venueCost', 'venueDecor'],
      subtotalEl: 'venueSubtotal',
      label: 'Venue & Rentals'
    },
    catering: {
      inputs: ['costPerPlate', 'barCost', 'cakeCost'],
      subtotalEl: 'cateringSubtotal',
      label: 'Catering & Drinks',
      compute: function () {
        var guests = getVal('guestCount');
        var perPlate = getVal('costPerPlate');
        var bar = getVal('barCost');
        var cake = getVal('cakeCost');
        return guests * perPlate + bar + cake;
      }
    },
    attire: {
      inputs: ['dressCost', 'groomAttire', 'hairMakeup', 'accessories'],
      subtotalEl: 'attireSubtotal',
      label: 'Attire & Beauty'
    },
    photo: {
      inputs: ['photographer', 'videographer', 'photoBooth'],
      subtotalEl: 'photoSubtotal',
      label: 'Photography & Video'
    },
    flowers: {
      inputs: ['bouquets', 'centerpieces', 'otherFlowers'],
      subtotalEl: 'flowersSubtotal',
      label: 'Flowers & Arrangements'
    },
    music: {
      inputs: ['bandDj', 'otherEntertainment'],
      subtotalEl: 'musicSubtotal',
      label: 'Music & Entertainment'
    },
    stationery: {
      inputs: ['invitations', 'programs', 'favors'],
      subtotalEl: 'stationerySubtotal',
      label: 'Stationery & Invitations'
    },
    transport: {
      inputs: ['coupleTransport', 'guestTransport'],
      subtotalEl: 'transportSubtotal',
      label: 'Transportation'
    },
    officiant: {
      inputs: ['officiant', 'rings', 'marriageLicense'],
      subtotalEl: 'officiantSubtotal',
      label: 'Ceremony & Officiant'
    },
    misc: {
      inputs: ['planner', 'insurance', 'tips', 'otherMisc'],
      subtotalEl: 'miscSubtotal',
      label: 'Miscellaneous'
    }
  };

  function getVal(id) {
    var el = document.getElementById(id);
    var v = parseFloat(el.value);
    return isNaN(v) ? 0 : v;
  }

  function formatCurrency(n) {
    return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  function calculateSubtotal(cat) {
    if (cat.compute) {
      return cat.compute();
    }
    var total = 0;
    for (var i = 0; i < cat.inputs.length; i++) {
      total += getVal(cat.inputs[i]);
    }
    return total;
  }

  function recalculate() {
    var grandTotal = 0;
    var breakdownHTML = '';
    var subtotals = {};

    var keys = Object.keys(categories);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      var cat = categories[key];
      var sub = calculateSubtotal(cat);
      subtotals[key] = sub;
      grandTotal += sub;

      document.getElementById(cat.subtotalEl).textContent = formatCurrency(sub);

      if (sub > 0) {
        breakdownHTML +=
          '<div class="breakdown-row">' +
          '<span class="label">' + cat.label + '</span>' +
          '<span class="value">$' + formatCurrency(sub) + '</span>' +
          '</div>';
      }
    }

    document.getElementById('breakdown').innerHTML = breakdownHTML;
    document.getElementById('grandTotal').textContent = '$' + formatCurrency(grandTotal);

    // Per-guest cost
    var guests = getVal('guestCount');
    var perGuestEl = document.getElementById('perGuest');
    if (guests > 0 && grandTotal > 0) {
      var perGuest = grandTotal / guests;
      perGuestEl.textContent = 'Cost per guest: $' + formatCurrency(Math.round(perGuest));
      perGuestEl.style.display = 'block';
    } else {
      perGuestEl.style.display = 'none';
    }

    // Budget bar
    var budget = getVal('totalBudget');
    var barContainer = document.getElementById('budgetBarContainer');
    var barFill = document.getElementById('budgetBarFill');
    var budgetSummary = document.getElementById('budgetSummary');

    if (budget > 0) {
      barContainer.style.display = 'block';
      var pct = Math.min((grandTotal / budget) * 100, 100);
      barFill.style.width = pct + '%';

      if (grandTotal > budget) {
        barFill.classList.add('over');
        var overBy = grandTotal - budget;
        budgetSummary.innerHTML =
          '<span class="over-budget">Over budget by $' + formatCurrency(overBy) + '</span>';
      } else {
        barFill.classList.remove('over');
        var remaining = budget - grandTotal;
        budgetSummary.innerHTML =
          '$' + formatCurrency(grandTotal) + ' of $' + formatCurrency(budget) +
          ' &mdash; <span class="remaining">$' + formatCurrency(remaining) + ' remaining</span>';
      }
    } else {
      barContainer.style.display = 'none';
    }
  }

  // Attach event listeners to all inputs
  var allInputs = document.querySelectorAll('input[type="number"]');
  for (var i = 0; i < allInputs.length; i++) {
    allInputs[i].addEventListener('input', recalculate);
  }

  // Initial calculation
  recalculate();
})();
