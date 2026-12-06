import { Component, type ChangeEvent, type ReactNode } from "react";
import Cell from "./components/cell";
import Pagination from "../../molecules/pagination";
import Select from "../../molecules/select";

import "./styles.css";

const PAGE_SIZE_OPTIONS = [5, 10, 20].map((n) => ({ value: String(n), label: String(n) }));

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
    this.pageChange = this.pageChange.bind(this);
    this.pageSizeChange = this.pageSizeChange.bind(this);
  }

  pageChange(page: number) {
    this.setState({ page: page - 1 });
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
                Rows
                <Select size="sm" value={String(pageSize)} onChange={this.pageSizeChange} options={PAGE_SIZE_OPTIONS} />
              </label>
              <Pagination
                className="ds-table__page-nav"
                page={Math.min(page + 1, numPages)}
                pageCount={numPages}
                onChange={this.pageChange}
              />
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
