package store

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"slices"
)

// Move reorders siblings, the ids of rows of table in order, so that id sits in front of before, or last when before is 0,
// and numbers their positions from 0.
func Move(ctx context.Context, db *sql.DB, table string, siblings []int64, id, before int64) error {
	if id == before {
		return nil
	}
	order := slices.DeleteFunc(slices.Clone(siblings), func(s int64) bool { return s == id })
	at := len(order)
	if before != 0 {
		if at = slices.Index(order, before); at < 0 {
			return errors.New("can only move in front of a sibling")
		}
	}
	order = slices.Insert(order, at, id)
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for i, s := range order {
		if _, err := tx.ExecContext(ctx, fmt.Sprintf(`UPDATE %s SET position = ? WHERE id = ?`, table), i, s); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// IDs returns the first column of the rows query returns.
func IDs(ctx context.Context, db *sql.DB, query string, args ...any) ([]int64, error) {
	rows, err := db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}
