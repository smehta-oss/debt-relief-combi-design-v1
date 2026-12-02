import { useEffect, useReducer, useRef } from 'react';

/* Base class for each screen's logic (props, state, setState).
   The logic classes come straight from the design canvas, so this keeps their API. */
export class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(update, cb) {
    Object.assign(this.state, typeof update === 'function' ? update(this.state) : update);
    if (this._rerender) this._rerender();
    if (cb) cb();
  }
}

export function truthy(v) { return !!v; }

/* Runs a DCLogic class as a React hook and returns its render values. */
export function useDC(Logic, props) {
  const [, force] = useReducer((x) => x + 1, 0);
  const ref = useRef(null);
  if (!ref.current) ref.current = new Logic(props);
  const c = ref.current;
  c.props = props;
  c._rerender = force;
  useEffect(() => {
    if (c.componentDidMount) c.componentDidMount();
    return () => { if (c.componentWillUnmount) c.componentWillUnmount(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return c.renderVals();
}
