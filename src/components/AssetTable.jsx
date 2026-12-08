import { Table, Button, Space } from 'antd';
import { CheckOutlined, EditOutlined } from '@ant-design/icons';

const AssetTable = ({ 
  columns, 
  data, 
  summaryColumns = [],
  showActions = false,
  onApprove,
  onEdit 
}) => {
  const tableColumns = [...columns];

  if (showActions) {
    tableColumns.push({
      title: 'Remark',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<CheckOutlined />}
            style={{ color: '#52c41a' }}
            onClick={() => onApprove && onApprove(record)}
            title="Approve"
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            style={{ color: '#dc2626' }}
            onClick={() => onEdit && onEdit(record)}
            title="Edit Remark"
          />
        </Space>
      ),
    });
  }

  return (
    <Table
      columns={tableColumns}
      dataSource={data}
      pagination={false}
      size="middle"
      bordered
      rowKey="id"
      summary={(pageData) => {
        if (summaryColumns.length === 0) return null;

        // Calculate totals
        const totals = {};
        summaryColumns.forEach(col => {
          totals[col.key] = pageData.reduce((sum, record) => {
            return sum + (Number(record[col.key]) || 0);
          }, 0);
        });

        // Find column indices for summary columns
        const getColumnIndex = (key) => {
          return columns.findIndex(c => c.key === key || c.dataIndex === key);
        };

        const firstSummaryCol = summaryColumns[0];
        const colSpanBefore = firstSummaryCol.colSpan || 1;

        // Build summary row cells
        const cells = [];
        
        // First cell with "Total" spanning columns before first summary
        cells.push(
          <Table.Summary.Cell key="total-label" index={0} colSpan={colSpanBefore}>
            <strong>Total</strong>
          </Table.Summary.Cell>
        );

        // Process remaining columns
        let currentColIndex = colSpanBefore;
        summaryColumns.forEach((summaryCol, idx) => {
          // Fill empty cells between summary columns
          const targetIndex = getColumnIndex(summaryCol.key);
          while (currentColIndex < targetIndex) {
            cells.push(
              <Table.Summary.Cell key={`empty-${currentColIndex}`} index={currentColIndex + 1} />
            );
            currentColIndex++;
          }

          // Add summary cell
          if (targetIndex >= 0) {
            const value = totals[summaryCol.key];
            const formattedValue = summaryCol.key === 'qty' || summaryCol.key === 'amount' || summaryCol.key === 'purchaseValue' 
              ? value.toLocaleString('en-IN', { 
                  minimumFractionDigits: summaryCol.key === 'qty' ? 0 : 2,
                  maximumFractionDigits: summaryCol.key === 'qty' ? 0 : 2
                })
              : '';
            
            cells.push(
              <Table.Summary.Cell key={`summary-${summaryCol.key}`} index={targetIndex + 1}>
                {formattedValue}
              </Table.Summary.Cell>
            );
            currentColIndex = targetIndex + 1;
          }
        });

        // Fill remaining columns
        while (currentColIndex < columns.length) {
          cells.push(
            <Table.Summary.Cell key={`empty-${currentColIndex}`} index={currentColIndex + 1} />
          );
          currentColIndex++;
        }

        // Add actions column if needed
        if (showActions) {
          cells.push(
            <Table.Summary.Cell key="actions" index={columns.length + 1} />
          );
        }

        return (
          <Table.Summary fixed>
            <Table.Summary.Row>
              {cells}
            </Table.Summary.Row>
          </Table.Summary>
        );
      }}
    />
  );
};

export default AssetTable;

