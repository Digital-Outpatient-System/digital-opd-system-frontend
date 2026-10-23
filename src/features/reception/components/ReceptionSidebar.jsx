function CrossMark() {
  return <span className="rx-mark" aria-hidden="true">+</span>
}

export function ReceptionSidebar({ onSignOut }) {
  return <aside className="rx-sidebar"><a className="rx-brand" href="#top"><CrossMark /><span>Digital OPD</span></a><nav><p className="nav-label">Workspace</p><a className="nav-item nav-item--active" href="#registration"><span aria-hidden="true">♧</span> Patient registration</a></nav><div className="sidebar-footer"><p>Reception access</p><button type="button" onClick={onSignOut} aria-label="Sign out">⇥ <span>Sign out</span></button></div></aside>
}
