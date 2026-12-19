import { Link } from 'react-router-dom';
import Modal from './Modal.jsx';
import { Steps } from './HowToContent.jsx';

export default function HowToPlay({ onClose }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <Steps compact />
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button type="button" className="btn btn-primary flex-1" onClick={onClose}>Got it</button>
        <Link to="/how-to-play" onClick={onClose} className="btn btn-ghost flex-1">Scoring details</Link>
      </div>
    </Modal>
  );
}
