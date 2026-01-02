import React from "react";
import AddBoxIcon from '@mui/icons-material/AddBox';
import IndeterminateCheckBoxIcon from '@mui/icons-material/IndeterminateCheckBox';
import { styled } from '@mui/material/styles';
import { SimpleTreeView } from '@mui/x-tree-view/SimpleTreeView';
import { TreeItem, treeItemClasses } from '@mui/x-tree-view/TreeItem';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import PropTypes from 'prop-types';

const CustomTreeItem = styled(TreeItem)({
  [`& .${treeItemClasses.iconContainer}`]: {
    '& .close': {
      opacity: 0.3,
    },
  },
});

export default function TreeSelect(props) {

  return (
    <div className="body" style={{ height: '100%' }}>
      <div className="panelStyle" style={{ height: '100%' }}>
        <SimpleTreeView
          defaultExpandedItems={['grid']}
          slots={{
            expandIcon: AddBoxIcon,
            collapseIcon: IndeterminateCheckBoxIcon,
            endIcon: FolderOpenIcon,
          }}
        >
          {props?.treeData[0]?.children.map((item) => {
            return (
              <CustomTreeItem key={item.name} itemId={item.name} label={item.name}>
                {item.children.map((child) => {
                  return (
                    <CustomTreeItem key={item.name+"-"+child.name} itemId={item.name+"-"+child.name} label={child.name}>
                      {child.children.map((subChild) => {
                        return (
                                <CustomTreeItem key={item.name+"-"+child.name+"-"+subChild.name} itemId={item.name+"-"+child.name+"-"+subChild.name} label={subChild.name}>
                                  {subChild.children.map((subSubSubChild) => {
                                    return (
                                      <div key={subSubSubChild.name}>
                                        <input
                                          type="checkbox"
                                          disabled={child.name !== props.region || item.name !== props.division?.trim()}
                                          id={child.name+"/"+subChild.name + "/" +subSubSubChild.name}
                                          name={subSubSubChild.fileSize}
                                          value={subSubSubChild.name}
                                          checked={props?.selectedCheckboxes.includes(child.name+"/"+subChild.name + "/" +subSubSubChild.name)}
                                          onChange={props?.handleCheckboxChange}
                                        />
                                        <label htmlFor={subSubSubChild.name}>{subSubSubChild.name}</label>
                                        <br />
                                      </div>
                                    );
                                  })}
                                </CustomTreeItem>
                        );
                      })}
                    </CustomTreeItem>
                  );
                })}
              </CustomTreeItem>
            );
          })}
        </SimpleTreeView>
        <br />
      </div>
    </div>
  );
}

TreeSelect.propTypes = {
  treeData: PropTypes.arrayOf(PropTypes.object),
  region: PropTypes.string,
  division: PropTypes.string,
  selectedCheckboxes: PropTypes.arrayOf(PropTypes.string),
  handleCheckboxChange: PropTypes.func,
};
