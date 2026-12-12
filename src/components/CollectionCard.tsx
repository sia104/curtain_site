import { Link, useNavigate } from 'react-router-dom';
import { categoryInfo, getColour, lightInfo } from '../catalogue/catalogue';
import type { Collection } from '../catalogue/collections';
import { applyPreset } from '../domain/config';
import { CurtainScene, type Furniture } from '../illustrations/CurtainScene';
import { useDesign } from '../state/DesignContext';
import { ArrowRight } from './Icons';
import { Plate } from './ui';

const FURNITURE: Record<string, Furniture> = {
  'Living room': 'sofa', 'Dining room': 'table', Bedroom: 'bed', Kitchen: 'chair', 'Drawing room': 'chair', Study: 'console', Hallway: 'console',
};
const WALLS = ['#ebe4d7', '#e6e2d6', '#ece3d6', '#e3e4da'];

export function CollectionCard({ collection, index = 0, headingLevel = 3, showSpecs = true }: { collection: Collection; index?: number; headingLevel?: 2 | 3; showSpecs?: boolean }) {
  const { startFromCollection } = useDesign();
  const navigate = useNavigate();
  const config = applyPreset(collection.id, collection.preset);
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="collection-card" aria-labelledby={`col-${collection.id}`}>
      <Plate>
        <CurtainScene config={config} opening={collection.preset.main?.heading === 'rod-pocket' ? 0 : 38} furniture={FURNITURE[collection.room] ?? 'none'} wall={WALLS[index % WALLS.length]} title={`${collection.name} collection`} />
      </Plate>
      <H id={`col-${collection.id}`}>{collection.name}</H>
      <div className="collection-card__meta">{collection.style} · {collection.room}</div>
      <p>{collection.description}</p>
      {showSpecs && (
        <dl className="collection-card__specs">
          <dt>Material</dt><dd>{categoryInfo[collection.material].name}</dd>
          <dt>Colour</dt><dd>{getColour(collection.colour).name}</dd>
          <dt>Light</dt><dd>{lightInfo[collection.light].name}</dd>
        </dl>
      )}
      <div className="collection-card__actions">
        <button
          type="button"
          className="btn btn--small"
          onClick={() => {
            startFromCollection(collection.id);
            navigate('/studio?step=heading');
          }}
        >
          Start with this design <ArrowRight />
        </button>
        {!showSpecs && <Link className="text-link small" to="/collections">All collections</Link>}
      </div>
    </article>
  );
}
