/**
 * WordPress dependencies
 */
import { store, getContext, getElement } from '@wordpress/interactivity';

/**
 * Open menu items, kept outside the reactive context.
 *
 * The document-level handlers run for every focus change on the page,
 * including one made synchronously inside another store's watch callback
 * (core's Navigation overlay focuses its first element from one). A reactive
 * read in the handler would subscribe that watch to this menu's state, so
 * opening a menu would re-run it and pull focus out of the new panel.
 */
const openMenus = new WeakSet();

/**
 * Whether a press is in progress, so focus it moves is left to the outside click.
 *
 * A press focuses its target before the click: on pointerdown for a mouse, and
 * after pointerup for a tap. Closing the menu at that point collapses a stacked
 * panel (as in the Navigation overlay), the items below move up, and the click
 * lands on whatever is now under the pointer. Only primary-button presses count
 * (touch and pen report button 0). The press ends at the click, at
 * pointercancel when a touch turns into a scroll, or in a timeout after
 * pointerup for a press that never produces a click.
 */
let isPointerDown = false;

/**
 * Timer that ends a press which never produced a click.
 */
let pressTimeout;

/**
 * How long after pointerup a press can still be waiting for its click, in ms.
 *
 * Chrome dispatches a tap's mouse events, and the focus and click with them, in
 * a later task than pointerup, so a zero-delay timeout often ends the press
 * before its focus. This only has to outlast that gap: the click, a key press or
 * pointercancel ends the press first.
 */
const PRESS_TIMEOUT = 1000;

const { state, actions } = store('hm-blocks/hm-mega-menu-block', {
	state: {
		get isMenuOpen() {
			return Object.values(state.menuOpenedBy).filter(Boolean).length > 0;
		},

		get menuOpenedBy() {
			const context = getContext();

			return context.menuOpenedBy;
		},
	},

	actions: {
		toggleMenuOnClick() {
			const context = getContext();
			const { ref } = getElement();

			if (state.menuOpenedBy.click || state.menuOpenedBy.focus) {
				actions.closeMenuOnClick();
			} else {
				context.previousFocus = ref;
				actions.openMenu('click');
			}
		},

		closeMenuOnClick() {
			actions.closeMenu('click');
			actions.closeMenu('focus');
		},

		handleMenuKeydown(event) {
			// Focus that follows a key press is keyboard focus.
			isPointerDown = false;

			if (state.menuOpenedBy.click) {
				// If Escape close the menu.
				if (event?.key === 'Escape') {
					actions.closeMenuOnClick();
				}
			}
		},

		handleOutsideClick(event) {
			const { ref } = getElement();

			// The press is over; later focus changes are handled again.
			isPointerDown = false;

			if (!openMenus.has(ref) || ref.contains(event.target)) {
				return;
			}

			actions.closeMenuOnClick();
		},

		handleOutsideFocus( event ) {
			const { ref } = getElement();

			if (
				isPointerDown ||
				! openMenus.has( ref ) ||
				ref.contains( event.target )
			) {
				return;
			}

			actions.closeMenuOnClick();
		},

		handlePointerDown( event ) {
			if ( event.button !== 0 ) {
				return;
			}

			// A new press isn't ended by the timeout of the one before it.
			clearTimeout( pressTimeout );
			isPointerDown = true;
		},

		handlePointerUp() {
			clearTimeout( pressTimeout );
			pressTimeout = setTimeout( () => {
				isPointerDown = false;
			}, PRESS_TIMEOUT );
		},

		handlePointerCancel() {
			isPointerDown = false;
		},

		openMenu(menuOpenedOn = 'click') {
			state.menuOpenedBy[menuOpenedOn] = true;
		},

		closeMenu(menuClosedOn = 'click') {
			const context = getContext();
			state.menuOpenedBy[menuClosedOn] = false;

			// Reset the menu reference and button focus when closed.
			if (!state.isMenuOpen) {
				if (context.megaMenu?.contains(window.document.activeElement)) {
					context.previousFocus?.focus();
				}
				openMenus.delete(context.megaMenu);
				context.previousFocus = null;
				context.megaMenu = null;
			}
		},
	},

	callbacks: {
		initMenu() {
			const context = getContext();
			const { ref } = getElement();

			// Set the menu reference when initialized.
			if (state.isMenuOpen) {
				context.megaMenu = ref;
				openMenus.add(ref);
			}
		},
	},
});
