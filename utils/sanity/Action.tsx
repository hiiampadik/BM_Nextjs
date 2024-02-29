  import styles from './ActionBlock.module.scss'

  export default function ActionBlock ({node}) {
    return (
      <div className={styles.action}>
        <a href={node.url}>{node.title}</a>
      </div>
    )

  }