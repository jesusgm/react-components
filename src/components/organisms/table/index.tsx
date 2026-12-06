import { Component, type ChangeEvent, type ReactNode } from "react";
import Cell from "./components/cell";
import Button from "../../atoms/button";

import "./styles.css";

/** A table row: its values are rendered in order, one cell each */
export type TableRow = Record<string, ReactNode>;

export interface TablePagination {
  /** Initial rows per page (5, 10 or 20). Default 10 */
  pageSize?: number;
}

export interface TableProps {
  /** Header labels */
  headers?: ReactNode[];
  /** Rows to show */
  rows: TableRow[];
  /** Enable pagination */
  pagination?: TablePagination;
}

interface TableState {
  page: number;
  pageSize: number;
}

class Table extends Component<TableProps, TableState> {
  constructor(props: TableProps) {
    super(props);

    this.state = {
      page: 0,
      pageSize: (props.pagination && props.pagination.pageSize) || 10
    };

    this.renderHeader = this.renderHeader.bind(this);
    this.renderBody = this.renderBody.bind(this);
    this.renderFooter = this.renderFooter.bind(this);
    this.nextPage = this.nextPage.bind(this);
    this.prevPage = this.prevPage.bind(this);
    this.pageSizeChange = this.pageSizeChange.bind(this);
  }

  nextPage() {
    const { rows } = this.props;
    const { page, pageSize } = this.state;

    const numPages = Math.ceil(rows.length / pageSize);
    if (page + 1 < numPages) {
      this.setState({
        page: this.state.page + 1
      });
    }
  }

  prevPage() {
    const { page } = this.state;

    if (page > 0) {
      this.setState({
        page: this.state.page - 1
      });
    }
  }

  pageSizeChange(event: ChangeEvent<HTMLSelectElement>) {
    this.setState({
      page: 0,
      pageSize: parseInt(event.target.value, 10)
    });
  }

  renderHeader() {
    const { headers } = this.props;
    if (!headers) {
      return null;
    }
    return (
      <thead className="ds-table__head">
        <tr>
          {headers.map((header, i) => (
            <Cell key={i} head>
              {header}
            </Cell>
          ))}
        </tr>
      </thead>
    );
  }

  renderBody() {
    const { rows, pagination } = this.props;
    const { page, pageSize } = this.state;

    const items = !pagination
      ? rows
      : rows.slice(page * pageSize, page * pageSize + pageSize);

    return (
      <tbody className="ds-table__body">
        {items.map((row, i) => {
          return (
            <tr key={i} className="ds-table__row">
              {Object.values(row).map((cell, j) => (
                <Cell key={`${i}${j}`}>
                  {cell}
                </Cell>
              ))}
            </tr>
          );
        })}
      </tbody>
    );
  }

  renderFooter() {
    const { rows, pagination, headers } = this.props;
    const { page, pageSize } = this.state;

    const numPages = Math.max(1, Math.ceil(rows.length / pageSize));
    if (!pagination) {
      return null;
    }
    return (
      <tfoot className="ds-table__foot">
        <tr>
          <td colSpan={headers ? headers.length : 1}>
            <div className="ds-table__pagination">
              <label className="ds-table__page-size">
                Filas
                <select value={pageSize} onChange={this.pageSizeChange}>
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </label>
              <span className="ds-table__page-info">
                Página {page + 1} de {numPages}
              </span>
              <span className="ds-table__page-nav">
                <Button size="sm" iconOnly aria-label="Página anterior" disabled={page === 0} onClick={() => this.prevPage()}>
                  {"‹"}
                </Button>
                <Button
                  size="sm"
                  iconOnly
                  aria-label="Página siguiente"
                  disabled={page + 1 >= numPages}
                  onClick={() => this.nextPage()}
                >
                  {"›"}
                </Button>
              </span>
            </div>
          </td>
        </tr>
      </tfoot>
    );
  }

  render() {
    return (
      <div className="ds-table">
        <table>
          {this.renderHeader()}
          {this.renderBody()}
          {this.renderFooter()}
        </table>
      </div>
    );
  }
}

export default Table;
