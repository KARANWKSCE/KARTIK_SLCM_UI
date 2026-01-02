import React from 'react';
import PropTypes from 'prop-types';

const UploadModal = ({ isOpen, onClose, onAccept }) => {
    if (!isOpen) {
        return null;
    }

    const handleClose = () => {
        onClose();
    };

    const modalOverlayStyle = {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(169, 169, 169, 0.8)', 
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
    };

    const modalContentStyle = {
        width: '35%',
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
        lineHeight: '1.6',
        textAlign: 'center', 
        border: '2px solid white',
    };

    // const warningSignStyle = {
    //     display: 'inline-flex',
    //     justifyContent: 'center',
    //     alignItems: 'center',
    //     width: '50px',
    //     height: '50px',
    //     borderRadius: '50%',
    //     border: '3px solid orange',
    //     color: 'orange',
    //     fontSize: '24px',
    //     fontWeight: 'bold',
    //     margin: '0 auto 20px', // Center and add spacing below
    // };

    const modalButtonsStyle = {
        display: 'flex',
        justifyContent: 'center',
        gap: '20px'
    };

    return (
        <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
                <h2 className="swal2-title" style={{ display: "block" }}>Are you sure you want to add an existing map file to this circuit?' The user can click 'OK' to proceed.</h2>
                <br />
                <br />
                <div style={modalButtonsStyle}>
                    <button className="button" aria-label='accept this dialog' onClick={onAccept}>
                        OK
                    </button>
                    <button className="button" aria-label='close this dialog' onClick={handleClose}>
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

UploadModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    message: PropTypes.string.isRequired
};

export default UploadModal;
