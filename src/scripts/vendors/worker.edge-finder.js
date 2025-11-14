const edgeThreshold = 40;
let pixelsRequiredForEdge = 100;
const edgeMinDistanceFromSide = 12;
let edgeBorderMin = 20;
const edgePadMin = 12;

// const edgeThreshold = 35;
// let pixelsRequiredForEdge = 60;
// const edgeMinDistanceFromSide = 12;
// let edgeBorderMin = 8;
// const edgePadMin = 6;

self.addEventListener('message', function (e) {
  const blurredData = e.data.blurredData;
  const edges = highpass(blurredData);

  self.postMessage({
    status: 'success',
    edges: edges
  });
});

function highpass(pixels) {
  const allEdges = { left: false, right: false, top: false, bottom: false };
  const xOperator = [1, 0, -1, 2, 0, -2, 1, 0, -1];
  const yOperator = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  const side = 3;
  const src = pixels.data;
  const canvasWidth = pixels.width;
  const canvasHeight = pixels.height;
  const edgeDictionary = { x: {}, y: {} };

  for (let y = 0; y < canvasHeight; y++) {
    for (let x = 0; x < canvasWidth; x++) {
      let sumRedsX = 0, sumGreensX = 0, sumBluesX = 0;
      let sumRedsY = 0, sumGreensY = 0, sumBluesY = 0;

      for (let ky = 0; ky < side; ky++) {
        for (let kx = 0; kx < side; kx++) {
          const yy = y + ky;
          const xx = x + kx;
          if (yy >= 0 && yy < canvasHeight && xx >= 0 && xx < canvasWidth) {
            const offset = (yy * canvasWidth + xx) * 4;

            const wx = xOperator[ky * side + kx];
            sumRedsX += src[offset] * wx;
            sumGreensX += src[offset + 1] * wx;
            sumBluesX += src[offset + 2] * wx;

            const wy = yOperator[ky * side + kx];
            sumRedsY += src[offset] * wy;
            sumGreensY += src[offset + 1] * wy;
            sumBluesY += src[offset + 2] * wy;
          }
        }
      }

      const sumAllX = Math.sqrt(sumRedsX ** 2 + sumGreensX ** 2 + sumBluesX ** 2);
      const sumAllY = Math.sqrt(sumRedsY ** 2 + sumGreensY ** 2 + sumBluesY ** 2);

      if (sumAllX > edgeThreshold &&
        x > edgeMinDistanceFromSide && y > edgeMinDistanceFromSide &&
        x < canvasWidth - edgeMinDistanceFromSide &&
        y < canvasHeight - edgeMinDistanceFromSide) {
        edgeDictionary.x[x] = (edgeDictionary.x[x] || 0) + 1;
      }

      if (sumAllY > edgeThreshold &&
        x > edgeMinDistanceFromSide && y > edgeMinDistanceFromSide &&
        x < canvasWidth - edgeMinDistanceFromSide &&
        y < canvasHeight - edgeMinDistanceFromSide) {
        edgeDictionary.y[y] = (edgeDictionary.y[y] || 0) + 1;
      }
    }
  }

  allEdges.left = findEdgeAndBorder(edgeDictionary.x, edgeBorderMin, edgePadMin, pixelsRequiredForEdge, true);
  allEdges.right = findEdgeAndBorder(edgeDictionary.x, edgeBorderMin, edgePadMin, pixelsRequiredForEdge, false);
  allEdges.top = findEdgeAndBorder(edgeDictionary.y, edgeBorderMin, edgePadMin, pixelsRequiredForEdge, true);
  allEdges.bottom = findEdgeAndBorder(edgeDictionary.y, edgeBorderMin, edgePadMin, pixelsRequiredForEdge, false);

  return allEdges;
}

// function findEdgeAndBorder(assocArray, edgeBorder, edgePad, numReq, startTopOrLeft = true) {
//   const edgeValues = { inside: false, outside: false };
//   const orig = { inside: false, outside: false };
//   let currentMax = 0, currentMaxCount = 0, currentMaxInside = 0, currentMaxInsideCount = 0;

//   function check(currentKey, currentValue) {
//     if (currentValue > numReq) {
//       const key = Number(currentKey);

//       if (edgeValues.outside && currentMaxCount < edgePad) {
//         if (startTopOrLeft ? key < (orig.outside + edgePad) : key > (orig.outside - edgePad)) {
//           currentMaxCount++;
//           if (currentValue >= currentMax) {
//             currentMax = currentValue;
//             edgeValues.outside = key;
//           }
//         }
//       }

//       if (edgeValues.inside && currentMaxInsideCount < edgePad) {
//         if (startTopOrLeft ? key < (orig.inside + edgePad) : key > (orig.inside - edgePad)) {
//           currentMaxInsideCount++;
//           if (currentValue >= currentMaxInside) {
//             currentMaxInside = currentValue;
//             edgeValues.inside = key;
//           }

//           if (currentMaxInsideCount == edgePad) {
//             return edgeValues;
//           }
//         }
//       }

//       if (!edgeValues.outside) {
//         currentMax = currentValue;
//         orig.outside = key;
//         edgeValues.outside = key;
//       } else {
//         if (!edgeValues.inside) {
//           if (startTopOrLeft ? key > (orig.outside + edgeBorder) : key < (orig.outside - edgeBorder)) {
//             currentMaxInside = currentValue;
//             orig.inside = key;
//             edgeValues.inside = key;
//           }
//         }
//       }
//     }
//   }

//   if (startTopOrLeft) {
//     for (const edgeKey in assocArray) check(edgeKey, assocArray[edgeKey]);
//   } else {
//     const keys = Object.keys(assocArray);
//     for (let i = keys.length - 1; i >= 0; i--) check(keys[i], assocArray[keys[i]]);
//   }
//   return edgeValues;
// }

function findEdgeAndBorder(assocArray, edgeBorder, edgePad, numReq, startTopOrLeft = true) {
  const edgeValues = { inside: false, outside: false };
  const orig = { inside: false, outside: false };
  let currentMax = 0, currentMaxCount = 0, currentMaxInside = 0, currentMaxInsideCount = 0;

  function check(currentKey, currentValue) {
    const key = Number(currentKey);
    if (currentValue > numReq) {
      if (edgeValues.outside && currentMaxCount < edgePad) {
        if (startTopOrLeft ? key < (orig.outside + edgePad) : key > (orig.outside - edgePad)) {
          currentMaxCount++;
          if (currentValue >= currentMax) {
            currentMax = currentValue;
            edgeValues.outside = key;
          }
        }
      }
      if (edgeValues.inside && currentMaxInsideCount < edgePad) {
        if (startTopOrLeft ? key < (orig.inside + edgePad) : key > (orig.inside - edgePad)) {
          currentMaxInsideCount++;
          if (currentValue >= currentMaxInside) {
            currentMaxInside = currentValue;
            edgeValues.inside = key;
          }
          if (currentMaxInsideCount === edgePad) return edgeValues;
        }
      }
      if (!edgeValues.outside) {
        currentMax = currentValue;
        orig.outside = key;
        edgeValues.outside = key;
      } else if (!edgeValues.inside) {
        if (startTopOrLeft ? key > (orig.outside + edgeBorder) : key < (orig.outside - edgeBorder)) {
          currentMaxInside = currentValue;
          orig.inside = key;
          edgeValues.inside = key;
        }
      }
    }
  }

  // 🔹 NEW: sorted numeric keys ensure correct directional scanning
  const keys = Object.keys(assocArray).map(Number).sort((a,b) => a - b);

  if (startTopOrLeft) {
    for (let i = 0; i < keys.length; i++) check(keys[i], assocArray[keys[i]]);
  } else {
    for (let i = keys.length - 1; i >= 0; i--) check(keys[i], assocArray[keys[i]]);
  }

  return edgeValues;
}




















/**
 * === WooCommerce Tax Logic ===
 * Retail & guests = not taxable
 * Wholesale = taxable
 * Applies to checkouts, renewals, and admin-created orders
 * Compatible with WooCommerce Subscriptions + Product Bundles + SATT
 */

// // === Make products non-taxable for guest and retail users ===
// add_filter('woocommerce_product_is_taxable', 'set_product_taxability_by_user_role_or_guest', 5, 2);
// function set_product_taxability_by_user_role_or_guest($taxable, $product) {

// 	// Allow this filter to run even during renewals or admin creation
// 	if ( is_admin() ) {
// 		if ( ! did_action('woocommerce_scheduled_subscription_payment') && ! doing_action('woocommerce_before_calculate_totals') ) {
// 			return $taxable;
// 		}
// 	}

// 	$user = wp_get_current_user();

// 	// Guest (includes cron renewals without a user) → not taxable
// 	if ( ! is_user_logged_in() ) {
// 		return false;
// 	}

// 	// Wholesale → taxable
// 	if ( in_array('wcwp_wholesale', (array) $user->roles, true) ) {
// 		return true;
// 	}

// 	// Retail / members → not taxable
// 	return false;
// }

// // === Force retail/guest items to be non-taxable before totals are calculated ===
// add_action('woocommerce_before_calculate_totals', function($cart) {
// 	if ( is_admin() && ! wp_doing_ajax() ) return;

// 	$user = wp_get_current_user();
// 	$is_wholesale = is_user_logged_in() && in_array('wcwp_wholesale', (array) $user->roles, true);

// 	foreach ( $cart->get_cart() as $cart_item ) {
// 		$product = $cart_item['data'];
// 		// Force tax-free status for retail & guest items (covers bundles, subscriptions, etc.)
// 		if ( ! $is_wholesale ) {
// 			$product->set_tax_status('none');
// 		}
// 	}
// }, 5);

// // === Catalog display: guests see tax-inclusive (like retail) ===
// add_filter('woocommerce_tax_display_shop', 'catalog_tax_display_by_user_role_or_guest', 100);
// function catalog_tax_display_by_user_role_or_guest($display) {
// 	if ( is_admin() ) return $display;

// 	if ( ! is_user_logged_in() ) {
// 		return 'incl'; // Guests see tax-inclusive
// 	}

// 	$user = wp_get_current_user();
// 	return in_array('wcwp_wholesale', (array) $user->roles, true) ? 'excl' : 'incl';
// }

// // === Cart/checkout display: guests see tax-inclusive ===
// add_filter('option_woocommerce_tax_display_cart', 'cart_tax_display_by_user_role_or_guest', 100);
// function cart_tax_display_by_user_role_or_guest($value) {
// 	if ( is_admin() ) return $value;

// 	if ( ! is_user_logged_in() ) {
// 		return 'incl'; // Guests see final price only
// 	}

// 	$user = wp_get_current_user();
// 	return in_array('wcwp_wholesale', (array) $user->roles, true) ? 'excl' : 'incl';
// }

// // === Cart Tax Class: apply only for wholesale ===
// add_filter('woocommerce_cart_item_tax_class', 'assign_tax_class_for_wholesale_only', 50, 2);
// function assign_tax_class_for_wholesale_only($tax_class, $cart_item) {
// 	$user = wp_get_current_user();

// 	// Wholesale = WET + GST
// 	if ( in_array('wcwp_wholesale', (array) $user->roles, true) ) {
// 		return 'standard';
// 	}

// 	// Guest or retail = no tax class (non-taxable)
// 	return '';
// }