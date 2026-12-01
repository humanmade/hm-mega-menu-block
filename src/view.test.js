import { getContext, getElement, store } from '@wordpress/interactivity';

import './view';

jest.mock( '@wordpress/interactivity', () => ( {
	getContext: jest.fn(),
	getElement: jest.fn(),
	store: jest.fn( ( namespace, definition ) => definition ),
} ) );

const { actions, callbacks } = store.mock.calls[ 0 ][ 1 ];

describe( 'mega menu focus handling', () => {
	let context;
	let item;

	beforeEach( () => {
		document.body.innerHTML = `
			<li id="menu">
				<button id="toggle">Our Company</button>
				<div id="panel"><a id="inside" href="/inside">Inside</a></div>
			</li>
			<a id="outside" href="/outside">Outside</a>
		`;
		item = document.getElementById( 'menu' );
		context = {
			menuOpenedBy: { click: true, focus: false },
			megaMenu: item,
			previousFocus: document.getElementById( 'toggle' ),
		};
		getContext.mockReturnValue( context );
		getElement.mockReturnValue( { ref: item } );
		callbacks.initMenu();
		actions.handlePointerCancel();
	} );

	it( 'keeps the menu open while focus remains inside', () => {
		actions.handleOutsideFocus( {
			target: document.getElementById( 'inside' ),
		} );

		expect( context.menuOpenedBy.click ).toBe( true );
	} );

	it( 'closes the menu when focus moves outside', () => {
		const outside = document.getElementById( 'outside' );
		outside.focus();

		actions.handleOutsideFocus( {
			target: outside,
		} );

		expect( context.menuOpenedBy.click ).toBe( false );
		expect( context.menuOpenedBy.focus ).toBe( false );
		expect( document.activeElement ).toBe( outside );
		expect( context.previousFocus ).toBeNull();
		expect( context.megaMenu ).toBeNull();
	} );

	it( 'leaves focus moved by a tap to the outside click', () => {
		// Closing on that focus collapses a stacked panel (as in the
		// Navigation overlay) before the click, so the click misses. A tap
		// focuses its target after pointerup, so the press lasts until click.
		const outside = document.getElementById( 'outside' );

		actions.handlePointerDown( { button: 0 } );
		actions.handleOutsideFocus( { target: outside } );

		expect( context.menuOpenedBy.click ).toBe( true );

		actions.handleOutsideClick( { target: outside } );

		expect( context.menuOpenedBy.click ).toBe( false );
	} );

	it( 'closes on outside focus again once the press has clicked', () => {
		const outside = document.getElementById( 'outside' );

		actions.handlePointerDown( { button: 0 } );
		actions.handleOutsideClick( { target: item } );
		actions.handleOutsideFocus( { target: outside } );

		expect( context.menuOpenedBy.click ).toBe( false );
	} );

	it( 'closes on outside focus again after a cancelled press', () => {
		actions.handlePointerDown( { button: 0 } );
		actions.handlePointerCancel();

		actions.handleOutsideFocus( {
			target: document.getElementById( 'outside' ),
		} );

		expect( context.menuOpenedBy.click ).toBe( false );
	} );

	it( 'ignores a non-primary button press when closing on outside focus', () => {
		actions.handlePointerDown( { button: 2 } );

		actions.handleOutsideFocus( {
			target: document.getElementById( 'outside' ),
		} );

		expect( context.menuOpenedBy.click ).toBe( false );
	} );

	it( 'closes on outside focus once a press that never clicked has timed out', () => {
		jest.useFakeTimers();
		actions.handlePointerDown( { button: 0 } );
		actions.handlePointerUp();
		jest.runAllTimers();
		jest.useRealTimers();

		actions.handleOutsideFocus( {
			target: document.getElementById( 'outside' ),
		} );

		expect( context.menuOpenedBy.click ).toBe( false );
	} );

	it( 'keeps leaving focus to the click right after pointerup, before the timeout', () => {
		jest.useFakeTimers();
		actions.handlePointerDown( { button: 0 } );
		actions.handlePointerUp();

		actions.handleOutsideFocus( {
			target: document.getElementById( 'outside' ),
		} );
		jest.useRealTimers();

		expect( context.menuOpenedBy.click ).toBe( true );
	} );

	it( 'keeps leaving focus to the click when the tap focuses in a later task', () => {
		// Chrome dispatches a tap's mouse events, and so its focus, in a later
		// task than pointerup.
		jest.useFakeTimers();
		actions.handlePointerDown( { button: 0 } );
		actions.handlePointerUp();
		jest.advanceTimersByTime( 100 );

		actions.handleOutsideFocus( {
			target: document.getElementById( 'outside' ),
		} );
		jest.useRealTimers();

		expect( context.menuOpenedBy.click ).toBe( true );
	} );

	it( 'does not end a press with the timeout of the press before it', () => {
		jest.useFakeTimers();
		actions.handlePointerDown( { button: 0 } );
		actions.handlePointerUp();
		jest.advanceTimersByTime( 900 );
		actions.handlePointerDown( { button: 0 } );
		jest.advanceTimersByTime( 200 );

		actions.handleOutsideFocus( {
			target: document.getElementById( 'outside' ),
		} );
		jest.useRealTimers();

		expect( context.menuOpenedBy.click ).toBe( true );
	} );

	it( 'treats a key press as keyboard focus even if a press never clicked', () => {
		actions.handlePointerDown( { button: 0 } );
		actions.handleMenuKeydown( { key: 'Tab' } );

		actions.handleOutsideFocus( {
			target: document.getElementById( 'outside' ),
		} );

		expect( context.menuOpenedBy.click ).toBe( false );
	} );

	it( 'returns focus to the toggle when Escape closes the menu', () => {
		const toggle = document.getElementById( 'toggle' );
		const inside = document.getElementById( 'inside' );
		inside.focus();

		actions.handleMenuKeydown( { key: 'Escape' } );

		expect( document.activeElement ).toBe( toggle );
		expect( context.menuOpenedBy.click ).toBe( false );
		expect( context.previousFocus ).toBeNull();
		expect( context.megaMenu ).toBeNull();
	} );

	it( 'ignores focus changes when no menu is open', () => {
		actions.closeMenuOnClick();
		context.menuOpenedBy.click = true;

		actions.handleOutsideFocus( {
			target: document.getElementById( 'outside' ),
		} );

		expect( context.menuOpenedBy.click ).toBe( true );
	} );

	it( 'does not read reactive state for a closed menu', () => {
		// Another store's watch can move focus synchronously; any reactive
		// read here would subscribe that watch to this menu's state.
		actions.closeMenuOnClick();
		getContext.mockClear();

		const outside = document.getElementById( 'outside' );
		actions.handleOutsideFocus( { target: outside } );
		actions.handleOutsideClick( { target: outside } );

		expect( getContext ).not.toHaveBeenCalled();
	} );
} );
