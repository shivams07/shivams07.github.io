import type { SkillGroup } from '../content/types'
import { Reveal } from './Reveal'
import { SkillCard } from './SkillCard'
import styles from './SkillGrid.module.css'

type Block = { kind: 'card'; group: SkillGroup } | { kind: 'compact'; groups: SkillGroup[] }

/** Consecutive compact groups share one wrapper so they can merge into a single card on phones. */
function toBlocks(groups: SkillGroup[]): Block[] {
  const blocks: Block[] = []
  for (const group of groups) {
    const last = blocks[blocks.length - 1]
    if (!group.compact) {
      blocks.push({ kind: 'card', group })
    } else if (last?.kind === 'compact') {
      last.groups.push(group)
    } else {
      blocks.push({ kind: 'compact', groups: [group] })
    }
  }
  return blocks
}

function GridItem({ group, index }: { group: SkillGroup; index: number }) {
  return (
    <Reveal
      index={index}
      className={[
        styles.item,
        group.span && styles[group.span],
        group.spanTablet && styles[group.spanTablet === 'wide' ? 'tabletWide' : 'tabletSingle'],
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <SkillCard group={group} />
    </Reveal>
  )
}

export function SkillGrid({ groups }: { groups: SkillGroup[] }) {
  // Reveal stagger follows the order of `groups`, including the cards inside a compact block.
  const indexOf = (group: SkillGroup) => groups.indexOf(group)
  return (
    <div className={styles.grid}>
      {toBlocks(groups).map((block) =>
        block.kind === 'card' ? (
          <GridItem key={block.group.id} group={block.group} index={indexOf(block.group)} />
        ) : (
          <div key={block.groups[0].id} className={styles.compact}>
            {block.groups.map((group) => (
              <GridItem key={group.id} group={group} index={indexOf(group)} />
            ))}
          </div>
        ),
      )}
    </div>
  )
}
